"use client";
 import React, { useRef, useEffect, useState } from "react";
 import {
  Box, Typography, IconButton, TextField, CircularProgress, Button, ToggleButton,
  ToggleButtonGroup, Dialog, DialogTitle, DialogContent, DialogActions, List, ListItem, ListItemText
 } from "@mui/material"; // Added Dialog components
 import CloseIcon from '@mui/icons-material/Close';
 import SendIcon from '@mui/icons-material/Send';
 import AutorenewIcon from '@mui/icons-material/Autorenew';
 import PlayArrowIcon from '@mui/icons-material/PlayArrow';
 import ReplayIcon from '@mui/icons-material/Replay';
 import MicIcon from '@mui/icons-material/Mic';
 import StopIcon from '@mui/icons-material/Stop';
 import TextsmsIcon from '@mui/icons-material/Textsms';
 import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
 import dynamic from "next/dynamic";
 import { useAiChat } from "@/contexts/AIChatContext";
 import useSpeechRecognition from "@/hooks/speechrecog/useSpeechRecognition";
 import useMenuItems from "@/hooks/menuitem/useMenuItems";
 import useOneMenuItemCustomizations from "@/hooks/customization/useOneMenuItemCustomizations";
 import { useTableSession } from "@/contexts/TableSessionContext";
 import { useCart } from "@/contexts/cartContext";
 import { CustomizationSelection, MenuItem } from "@/types/common";
 import '../app/home/home.css'

 // Lottie animations
 const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
 import ai_loading from "../../public/lotties/ai_loading.json";
 import servai from "../../public/lotties/servai.json";
 import speechwaves from "../../public/lotties/speechwaves.json";
 import ai_orb from "../../public/lotties/ai_orb.json";

 const ai_loading_options = {
  animationData: ai_loading,
  loop: true,
  autoplay: true,
 };

 const servai_options = {
  animationData: servai,
  loop: true,
  autoplay: true,
 };

 const speechwaves_options = {
  animationData: speechwaves,
  loop: true,
  autoplay: true,
 };

 const ai_orb_options = {
  animationData: ai_orb,
  loop: true,
  autoplay: true,
 };

 interface ChatMassages {
  message: string;
  timestamp: string;
  isCustomer: boolean;
  isAud: boolean;
 }

 type AssistantMode = 'text' | 'audio';

 interface AIAssistantProps {
  setIsAssistant: (isAssistant: boolean) => void;
  router: any;
  initialMode: AssistantMode;
 }

 const AIAssistant: React.FC<AIAssistantProps> = ({ setIsAssistant, router, initialMode }) => {
  const { callGpt, messages, refreshMessages, classification, isLoading, orderItems } = useAiChat();
  const [isAILoading, setIsAILoading] = useState(false);
  const [AIClassification, setAIClassification] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMassages[]>(messages);
  const [inputFieldMessage, setInputFieldMessage] = useState<string>('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { startListening, stopListening, isListening, transcript, resetTranscript } = useSpeechRecognition();
  const [currentMode, setCurrentMode] = useState<AssistantMode>(initialMode);

  const [isAISpeaking, setIsAISpeaking] = useState(false);
  type PlaybackState = 'loading' | 'playing' | 'error' | null;
  const [playbackState, setPlaybackState] = useState<{ index: number | null, state: PlaybackState }>({ index: null, state: null });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const manualEndTriggeredRef = useRef<boolean>(false);

  const lastPlayedMessageTimestamp = useRef<string | null>(null);
  const isInitialMount = useRef(true);

  const getMenuItems = useMenuItems();
  const getOneMenuItemCustomizations = useOneMenuItemCustomizations();
  const { restaurantId } = useTableSession();
  const { addToCart, clearCart } = useCart();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  // State for Order Summary Dialog
  const [isOrderSummaryDialogOpen, setIsOrderSummaryDialogOpen] = useState(false);

  const handleOpenOrderSummaryDialog = () => {
    setIsOrderSummaryDialogOpen(true);
  };

  const handleCloseOrderSummaryDialog = () => {
    setIsOrderSummaryDialogOpen(false);
  };


  const playTTS = async (text: string, messageTimestamp: string, index: number, useOpenAI: boolean = false) => {
    if (lastPlayedMessageTimestamp.current === messageTimestamp) {
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
        URL.revokeObjectURL(audioRef.current.src);
      }
      audioRef.current = null;
    }
    setPlaybackState({ index: null, state: null });
    setIsAISpeaking(false);

    manualEndTriggeredRef.current = false;
    setPlaybackState({ index: index, state: 'loading' });
    setIsAISpeaking(true);

    try {
      const apiUrl = useOpenAI ? '/api/tts/openai' : '/api/tts';

      const requestBody = JSON.stringify({
        text: text,
        ...(useOpenAI && { voice: 'nova', model: null })
      });

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      });

      if (!response.ok) {
        let errorMsg = `TTS API request to ${apiUrl} failed with status ${response.status}`;
        try {
          const errorData = await response.json();
          if (errorData && errorData.error) errorMsg += ` - ${errorData.error}`;
        } catch (e) {
          errorMsg += ` - ${response.statusText || 'Server returned an error'}`;
        }
        throw new Error(errorMsg);
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      audioRef.current = new Audio(audioUrl);

      const handleAudioEndCleanup = (triggerSource: 'onended' | 'ontimeupdate' | 'onerror' | 'manualstop') => {
        if (playbackState.index === index) {
          setPlaybackState({ index: null, state: null });
        } else {
          setPlaybackState((prev) => ({ index: prev.index, state: null }));
        }
        URL.revokeObjectURL(audioUrl);
        if (audioRef.current && audioRef.current.src === audioUrl) {
          audioRef.current.onplaying = null;
          audioRef.current.onloadedmetadata = null;
          audioRef.current.ontimeupdate = null;
          audioRef.current.onended = null;
          audioRef.current.onerror = null;
          audioRef.current = null;
        }
        setIsAISpeaking(false);
      };

      audioRef.current.onplaying = () => {
        if (playbackState.index === index) {
          setPlaybackState({ index: index, state: 'playing' });
        }
      };

      audioRef.current.onended = () => {
        if (!manualEndTriggeredRef.current) {
          manualEndTriggeredRef.current = true;
          handleAudioEndCleanup('onended');
        }
      };

      audioRef.current.onerror = (e) => {
        if (playbackState.index === index) {
          setPlaybackState({ index: index, state: 'error' });
        }
        handleAudioEndCleanup('onerror');
      };

      audioRef.current.ontimeupdate = () => {
        if (audioRef.current && !manualEndTriggeredRef.current) {
          const currentTime = audioRef.current.currentTime;
          const duration = audioRef.current.duration;
          if (duration && isFinite(duration) && duration > 0 && (duration - currentTime < 0.2)) {
            manualEndTriggeredRef.current = true;
            handleAudioEndCleanup('ontimeupdate');
          }
        }
      };

      await audioRef.current.play();
      lastPlayedMessageTimestamp.current = messageTimestamp;

    } catch (error) {
      console.error("Error playing TTS:", error);
      if (playbackState.index === index && playbackState.state === 'loading') {
        setPlaybackState({ index: index, state: 'error' });
      }
      if (audioRef.current) {
        if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
          URL.revokeObjectURL(audioRef.current.src);
        }
        audioRef.current = null;
      }
      manualEndTriggeredRef.current = false;
      setIsAISpeaking(false);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
          URL.revokeObjectURL(audioRef.current.src);
        }
        audioRef.current = null;
      }
      lastPlayedMessageTimestamp.current = null;
      stopListening();
      resetTranscript();
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    if (currentMode === 'audio' && transcript && !isInitialMount.current) {
        callGpt(transcript, true);
    }
    if (isInitialMount.current) {
        isInitialMount.current = false;
    }
  }, [transcript, currentMode]);

  useEffect(() => {
    if (classification)
      setAIClassification(classification);
  }, [classification]);

  useEffect(() => {
    setIsAILoading(isLoading);
  }, [isLoading]);

  useEffect(() => {
    setChatMessages(messages);
    if (currentMode === 'audio' && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (!lastMessage.isCustomer && !lastMessage.isAud && lastPlayedMessageTimestamp.current !== lastMessage.timestamp) {
        playTTS(lastMessage.message, lastMessage.timestamp, messages.length - 1, true);
      }
    }
  }, [messages, currentMode]);

  useEffect(() => {
    const fetchMenuItems = async () => {
      if (restaurantId) {
        const items = await getMenuItems(restaurantId);
        if (items) {
          setMenuItems(items);
        }
      }
    };
    fetchMenuItems();
  }, [restaurantId]);

  const handleSendMessage = () => {
    if (inputFieldMessage.trim()) {
      callGpt(inputFieldMessage, false);
      setInputFieldMessage('');
    }
  };

  const handleAddToCart = () => {
    if (!orderItems || orderItems.length === 0) {
      return;
    }
    clearCart();

    orderItems.map(async (item) => {
      const menuItem = menuItems.find(food => food.name.toLowerCase() === item.name.toLowerCase());

      if (menuItem) {
        const customization = await getOneMenuItemCustomizations(restaurantId!, { name: menuItem.name, customizationIds: menuItem.customizationIds });

        if (menuItem) {
          const mappedCustomizations = menuItem.customizationIds.map((customizationId) => {
            const matchedCustomization = customization?.find(custom => custom.id === customizationId);

            if (matchedCustomization) {
              const orderCustomization = item.customizations.find((cust: any) => cust.name.toLowerCase() === matchedCustomization.name.toLowerCase());

              if (orderCustomization) {
                const normalizedOrderOptions = orderCustomization.options.map((option: any) => option.toLowerCase());

                const filteredOptions = matchedCustomization.options.filter(option =>
                  normalizedOrderOptions.includes(option.name.toLowerCase())
                );

                return {
                  name: matchedCustomization.name,
                  options: filteredOptions.map(option => ({
                    name: option.name,
                    price: option.price,
                    extraCalories: option.extraCalories,
                  }))
                };
              }
            }
            return null;
          });

          const cartItem = {
            id: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            calories: menuItem.calories,
            selectedCustomizations: mappedCustomizations
              .filter((customization) => customization !== null)
              .map(customization => ({
                customizationName: customization!.name,
                customizationOptions: customization!.options
              })) as CustomizationSelection[],
            quantity: Number(item.quantity),
            note: item.note ?? '',
          };
          cartItem.price = cartItem.price + cartItem.selectedCustomizations.reduce((acc, curr) => { return acc + curr.customizationOptions.reduce((acc, curr) => { return acc + curr.price }, 0) }, 0);

          addToCart(cartItem);
        }
      }
    });

    setAIClassification("");
  };

  const handleModeChange = (
    event: React.MouseEvent<HTMLElement>,
    newMode: AssistantMode | null,
  ) => {
    if (newMode !== null) {
      setCurrentMode(newMode);
      if (isListening) {
        stopListening();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
          URL.revokeObjectURL(audioRef.current.src);
        }
        audioRef.current = null;
      }
      setPlaybackState({ index: null, state: null });
      setIsAISpeaking(false);
      lastPlayedMessageTimestamp.current = null;
      resetTranscript();
    }
  };

  const handleOrbClick = () => {
    if (currentMode === 'audio') {
      if (isListening) {
        stopListening();
      } else {
        if (audioRef.current) {
            audioRef.current.pause();
            if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
                URL.revokeObjectURL(audioRef.current.src);
            }
            audioRef.current = null;
        }
        setPlaybackState({ index: null, state: null });
        setIsAISpeaking(false);

        resetTranscript();
        startListening();
      }
    }
  };

  const getOrbAnimation = () => {
    if (currentMode === 'audio') {
      if (isListening) {
        return speechwaves_options.animationData;
      } else if (isAILoading || isAISpeaking) {
        return ai_loading_options.animationData;
      } else {
        return ai_orb_options.animationData;
      }
    }
    return null;
  };

  const getOrbMessage = () => {
    if (isListening) {
      return "Tap When Done";
    } else if (isAILoading) {
      return "Thinking...";
    } else if (isAISpeaking) {
      return "Speaking...";
    } else {
      return "Tap To Speak";
    }
  };


  return (
    <Box sx={{ display: "flex", flexDirection: "column", width: "100%", height: "84vh" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, paddingBottom: 1, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0' }}>
        <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 0 }}>
          <Lottie
            animationData={servai_options.animationData}
            loop={servai_options.loop}
            autoplay={servai_options.autoplay}
            style={{
              width: 70,
              height: 70,
              padding: 0,
              margin: 0,
              borderRadius: '100%',
            }}
          />
          <Typography sx={{ color: "black", fontWeight: 'bolder' }} variant="h5">
            ServAI
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 2 }}>
          <ToggleButtonGroup
            value={currentMode}
            exclusive
            onChange={handleModeChange}
            aria-label="assistant mode"
            sx={{
              '& .MuiToggleButton-root': {
                border: '1px solid #d0d0d0',
                '&.Mui-selected': {
                  backgroundColor: '#462B9C',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: '#5E3BBF',
                  },
                },
              },
            }}
          >
            <ToggleButton value="text" aria-label="text mode">
              <TextsmsIcon />
            </ToggleButton>
            <ToggleButton value="audio" aria-label="audio mode">
              <RecordVoiceOverIcon />
            </ToggleButton>
          </ToggleButtonGroup>

          <IconButton
            size="large"
            sx={{ borderRadius: '50%', borderColor: '#d0d0d0', borderWidth: 1, borderStyle: 'solid' }}
            onClick={refreshMessages}
          >
            <AutorenewIcon />
          </IconButton>
          <IconButton
            size="large"
            sx={{ borderRadius: '50%', borderColor: '#d0d0d0', borderWidth: 1, borderStyle: 'solid' }}
            onClick={() => setIsAssistant(false)}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Main chat area / Audio Orb area */}
      {currentMode === 'text' ? (
        <Box sx={{ flexGrow: 1, overflowY: "auto", padding: 2 }} ref={chatContainerRef}>
          {chatMessages.map((item, index) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                justifyContent: item.isCustomer ? "flex-end" : "flex-start",
                marginBottom: 2,
              }}
            >
              <Box
                sx={{
                  backgroundColor: item.isCustomer ? "#f0f0f0" : "#f4e6ff",
                  borderRadius: "10px",
                  padding: 2,
                  maxWidth: "80%",
                }}
              >
                <Typography sx={{ color: "black", whiteSpace: "pre-line" }}>
                  {item.message.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <b key={i}>{part.slice(2, -2)}</b>
                    ) : (
                      <React.Fragment key={i}>{part}</React.Fragment>
                    )
                  )}
                </Typography>

                <Typography
                  sx={{
                    color: "#888",
                    fontSize: "0.65rem",
                    marginTop: "4px",
                  }}
                >
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Typography>

                {!item.isCustomer && index === chatMessages.length - 1 && AIClassification !== "" && (
                  <>
                    {AIClassification === "placing order" && (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1, marginTop: 2 }}>
                        <Button
                          onClick={handleOpenOrderSummaryDialog}
                          sx={{ backgroundColor: "#5E3BBF", color: "white", width: "100%" }}
                        >
                          Show Order 📝
                        </Button>
                        <Button onClick={handleAddToCart} sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }}>
                          Go to Cart 🛒
                        </Button>
                      </Box>
                    )}
                    {AIClassification === "order tracking" && (
                      <Button sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }} onClick={() => {
                        setChatMessages([...chatMessages,
                        {
                          message: "Waiter Has been notified, please allow few minutes for them to arrive at your table.",
                          timestamp: new Date().toISOString(),
                          isCustomer: false, isAud: false
                        }]); setAIClassification("")
                      }}>Call Waiter 💁</Button>
                    )}
                    {AIClassification === "suggestions" && (
                      <Button
                        onClick={() => {
                          router.push("/categories");
                          setIsAssistant(false);
                        }}
                        sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }}
                      >
                        See All ↗️
                      </Button>
                    )}
                  </>
                )}
              </Box>
              {!item.isCustomer && (
                <IconButton
                  size="small"
                  sx={{
                    borderRadius: '50%',
                    backgroundColor: '#462B9C',
                    color: 'white',
                    '&:hover': { backgroundColor: '#5E3BBF' },
                    '&:active': { backgroundColor: '#462B9C' },
                    '&:focus': { outline: 'none' },
                    marginLeft: 1,
                    height: 40,
                    width: 40,
                    opacity: (playbackState.index !== null && playbackState.index !== index) || playbackState.state === 'error' ? 0.5 : 1,
                  }}
                  onClick={() => playTTS(item.message, item.timestamp, index, true)}
                  disabled={
                    (playbackState.state === 'loading' || playbackState.state === 'playing') && playbackState.index !== index
                  }
                >
                  {playbackState.index === index && playbackState.state === 'loading' ? (
                    <CircularProgress
                      size={24}
                      sx={{ color: 'white' }}

                    />
                  ) : playbackState.index === index && playbackState.state === 'playing' ? (
                    <StopIcon />
                  ) : playbackState.index === index && playbackState.state === 'error' ? (
                    <ReplayIcon />
                  ) : (
                    <PlayArrowIcon />
                  )}
                </IconButton>
              )}
            </Box>
          ))}

          {isAILoading && chatMessages.length > 0 && chatMessages[chatMessages.length - 1].isCustomer && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-start",
                marginBottom: 2,
              }}
            >
              <Box
                sx={{
                  backgroundColor: "#f4e6ff",
                  borderRadius: "10px",
                  padding: 2,
                  maxWidth: "80%",
                }}
              >
                <Lottie
                  animationData={ai_loading_options.animationData}
                  loop={ai_loading_options.loop}
                  autoplay={ai_loading_options.autoplay}
                  style={{ width: 150, height: 'auto' }}
                />
              </Box>
            </Box>
          )}
        </Box>
      ) : (
        // Audio Mode UI: Responsive Orb animation
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            gap: 2,
            cursor: (isListening || isAILoading || isAISpeaking) ? 'default' : 'pointer',
            position: 'relative',
          }}
        >
          {isListening || isAILoading || isAISpeaking ? (
              <Lottie
                  animationData={getOrbAnimation()}
                  loop={true}
                  onClick={handleOrbClick}
                  autoplay={true}
                  style={{
                      width: 250,
                      height: 250,
                      transition: 'transform 0.3s ease-in-out',
                      animation: (isListening || isAILoading || isAISpeaking) ? 'pulseOrb 1.5s infinite ease-in-out' : 'none',
                  }}
              />
          ) : (
              <Lottie
                  animationData={getOrbAnimation()}
                  loop={true}
                  autoplay={true}
                  onClick={handleOrbClick}
                  style={{
                      width: 250,
                      height: 250,
                  }}
              />
          )}
          <Typography variant="h6" color="textSecondary" sx={{
            mt: -2,
            textAlign: 'center',
            minHeight: '1.5em',
          }}>
            {getOrbMessage()}
          </Typography>

          {currentMode === 'audio' && messages.length > 0 && messages[messages.length - 1].isCustomer && (
            <Typography
              sx={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                maxWidth: '80%',
                textAlign: 'center',
                color: 'gray',
                fontSize: '0.85rem',
                opacity: 0.7,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {messages[messages.length - 1].message}
            </Typography>
          )}

          {/* Buttons for Audio Mode */}
          {currentMode === 'audio' && AIClassification !== "" && !isAILoading && isAISpeaking && (
            <Box
              sx={{
                position: 'absolute',
                bottom: 80,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '80%',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {AIClassification === "placing order" && (
                <>
                  <Button onClick={handleOpenOrderSummaryDialog} sx={{ backgroundColor: "#5E3BBF", color: "white", width: "100%" }}>
                    Show Order 📝
                  </Button>
                  <Button onClick={handleAddToCart} sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }}>
                    Go to Cart 🛒
                  </Button>
                </>
              )}
              {AIClassification === "order tracking" && (
                <Button sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }} onClick={() => {
                  setChatMessages([...chatMessages,
                  {
                    message: "Waiter Has been notified, please allow few minutes for them to arrive at your table.",
                    timestamp: new Date().toISOString(),
                    isCustomer: false, isAud: false
                  }]); setAIClassification("")
                }}>Call Waiter 💁</Button>
              )}
              {AIClassification === "suggestions" && (
                <Button
                  onClick={() => {
                    router.push("/categories");
                    setIsAssistant(false);
                  }}
                  sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }}
                >
                  See All ↗️
                </Button>
              )}
            </Box>
          )}
        </Box>
      )}

      {/* Input / Mic button area (simplified for audio mode) */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 2, borderTop: currentMode === "text" ? "1px solid #d0d0d0" : "0px" }}>
        {currentMode === 'text' && (
          <>
            <TextField
              variant="outlined"
              fullWidth
              placeholder="Type your message..."
              sx={{ marginRight: 2 }}
              value={inputFieldMessage}
              onChange={(e) => setInputFieldMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSendMessage();
                }
              }}
            />
            <IconButton
              size="large"
              sx={{
                borderRadius: '50%',
                backgroundColor: '#462B9C',
                color: 'white',
                '&:hover': {
                  backgroundColor: '#5E3BBF',
                },
                '&:active': {
                  backgroundColor: '#462B9C',
                  color: 'white',
                },
                '&:focus': {
                  outline: 'none',
                }
              }}
              onClick={handleSendMessage}
            >
              <SendIcon />
            </IconButton>
          </>
        )}
      </Box>

      {/* Order Summary Dialog */}
      <Dialog open={isOrderSummaryDialogOpen} onClose={handleCloseOrderSummaryDialog} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Order Summary
              <IconButton onClick={handleCloseOrderSummaryDialog}>
                  <CloseIcon />
              </IconButton>
          </DialogTitle>
          <DialogContent dividers>
              {orderItems && orderItems.length > 0 ? (
                  <List>
                      {orderItems.map((item, index) => (
                          <ListItem key={index} disablePadding>
                              <ListItemText
                                  primary={`${item.quantity}x ${item.name}`}
                                  secondary={
                                      <>
                                          {item.customizations && item.customizations.length > 0 && (
                                              <Typography component="span" variant="body2" color="text.secondary">
                                                  Customizations: {item.customizations.map((cust: any) =>
                                                      `${cust.name}: ${cust.options.join(', ')}`
                                                  ).join('; ')}
                                              </Typography>
                                          )}
                                          {item.note && (
                                              <Typography component="span" variant="body2" color="text.secondary" display="block">
                                                  Note: {item.note}
                                              </Typography>
                                          )}
                                      </>
                                  }
                              />
                          </ListItem>
                      ))}
                  </List>
              ) : (
                  <Typography>No items to display for the current order.</Typography>
              )}
          </DialogContent>
          <DialogActions>
              <Button onClick={handleCloseOrderSummaryDialog} sx={{ color: '#462B9C' }}>Close</Button>
              <Button onClick={() => { handleAddToCart(); handleCloseOrderSummaryDialog(); }} variant="contained" sx={{ backgroundColor: '#462B9C', '&:hover': { backgroundColor: '#5E3BBF' } }}>
                  Add All to Cart
              </Button>
          </DialogActions>
      </Dialog>
    </Box>
  );
 };

 export default AIAssistant;