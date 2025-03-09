"use client";
import React, { useRef } from "react";
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
import { Box, Typography, IconButton, Grid, Container, Button, Chip, TextField } from "@mui/material";
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import "./home.css";
import { useRouter } from "next/navigation";
import useMenuItems from "@/hooks/menuitem/useMenuItems";
import useOrders from "@/hooks/order/useOrders";
import { Category, MenuItem, Order } from "@/types/common";
import LoadingAnimation from "@/components/loading";
import { useTableSession } from "@/contexts/TableSessionContext";
import { useAuth } from "@/contexts/AuthContext";
import useCategories from "@/hooks/category/useCategories";
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import { useAiChat } from "@/contexts/AIChatContext";
import AutorenewIcon from '@mui/icons-material/Autorenew';
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import ai_loading from "../../../public/lotties/ai_loading.json";
import { useCart } from "@/contexts/cartContext";
import useSingleMenuItems from "@/hooks/menuitem/useSingleMenuItem";
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';

const ai_loading_options = {
  animationData: ai_loading,
  loop: true,
  autoplay: true,
};


const getStatusChipColor = (status: string) => {
  switch (status) {
    case 'Received':
      return '#05b733';
    case 'Preparing':
      return '#5f47ff';
    case 'Serving':
      return '#df9800';
    case 'Payment':
      return '#103ff0';
    case 'Done':
      return '#9e9e9e';
    default:
      return '#9e9e9e';
  }
};

interface ChatMassages {
  message: string;
  timestamp: string;
  isCustomer: boolean;
}

const OPENAI_API_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY;


const useSpeechRecognition = () => {
  const [isListening, setIsListening] = React.useState(false);
  const [transcript, setTranscript] = React.useState("");
  const [volumeLevel, setVolumeLevel] = React.useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const convertToWav = (audioBlob: Blob): Blob => {
    return new Blob([audioBlob], { type: "audio/wav" });
  };

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsListening(true);

      // Setup MediaRecorder for capturing audio
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' }); // Using webm or ogg format
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      // Handle volume level visualization (optional)
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const processAudioData = () => {
        analyser.getByteFrequencyData(dataArray);
        const maxVolume = Math.max(...dataArray) / 255;
        setVolumeLevel(maxVolume * 100);
        requestAnimationFrame(processAudioData);
      };

      processAudioData();
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopListening = async () => {
    setIsListening(false);
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }

    // Process recorded audio
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' }); // Ensure it's webm or ogg
    audioChunksRef.current = []; // Clear buffer after recording


    const wavBlob = convertToWav(audioBlob);

    // Send audio to OpenAI Whisper API
    const formData = new FormData();
    formData.append("file", audioBlob, "audio.webm"); // Use the correct file extension
    formData.append("model", "whisper-1");

    try {
      const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Error with transcription request");
      }

      const data = await response.json();
      setTranscript(data.text);
    } catch (error) {
      console.error("Error transcribing audio:", error);
    }
  };

  return { isListening, transcript, startListening, stopListening, volumeLevel };
};



const AudioWaveformWithSpeech: React.FC = () => {
  const { volumeLevel } = useSpeechRecognition();
  const [phase, setPhase] = React.useState<number>(0);
  const [micVolume, setMicVolume] = React.useState<number>(0);

  React.useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      setPhase((prevPhase) => prevPhase + 0.1);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  React.useEffect(() => {
    if (volumeLevel) setMicVolume(volumeLevel);
  }, [volumeLevel]);

  const totalBars = 7;
  const bars = [];

  for (let i = 0; i < totalBars; i++) {
    const offset = (i / totalBars) * Math.PI * 2;
    const sineValue = Math.sin(phase + offset);
    const normalized = (sineValue + 1) / 2;
    const heightPercent = normalized * micVolume;

    bars.push(
      <div
        key={i}
        style={{
          width: "10%",
          height: `${heightPercent}%`,
          backgroundColor: "#4A90E2",
          borderRadius: "4px",
          transition: "height 0.1s ease",
        }}
      />
    );
  }

  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", width: "80%", alignItems: "flex-end", height: "100%", bg: "#f0f0f0", borderRadius: 2, p: 1 }}>
      {bars}
    </Box>
  );
};

export { AudioWaveformWithSpeech };


const Home = () => {
  const router = useRouter()
  const { user } = useAuth();
  const { callGpt, messages, refreshMessages, classification, isLoading, parsedOrder } = useAiChat();
  const [isAILoading, setIsAILoading] = React.useState(false);
  const [AIClassification, setAIClassification] = React.useState("");
  const [micVolume, setMicVolume] = React.useState(0);
  const [AIParsedOrder, setAIParsedOrder] = React.useState<{ [key: string]: string; }[]>([]);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([])
  const getOrders = useOrders();
  const getMenuItems = useMenuItems();
  const getSingleMenuItem = useSingleMenuItems();
  const getAllCategories = useCategories()
  const [categories, setCategories] = React.useState<Category[]>([])
  const [orders, setOrders] = React.useState<Order[]>([])
  const [restId, setRestId] = React.useState("")
  const [isAssistant, setIsAssistant] = React.useState(false)
  const [chatMessages, setChatMessages] = React.useState<ChatMassages[]>(messages);
  const [inputFieldMessage, setInputFieldMessage] = React.useState<string>('');
  const { restaurantId } = useTableSession();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const {addToCart, clearCart} = useCart();
  const { startListening, stopListening, isListening, transcript, volumeLevel } = useSpeechRecognition();



  React.useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);
  
  React.useEffect(() => {
    if (transcript) {
      callGpt(transcript);
    }
  }, [transcript]);

  React.useEffect(() => {
    if (classification)
      setAIClassification(classification);
  }, [classification])
  React.useEffect(() => {
    if (volumeLevel)
      setMicVolume(volumeLevel);
  }, [volumeLevel])

  React.useEffect(() => {
    if (parsedOrder)
      setAIParsedOrder(parsedOrder);
  }, [parsedOrder])
  
  React.useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

  React.useEffect(() => {
    setChatMessages(messages);
  }, [messages])

  React.useEffect(() => {
    setIsAILoading(isLoading);
  }, [isLoading])

  React.useEffect(() => {
    const fetchMenuItems = async () => {
      if (restId) {
        const menuitems = await getMenuItems(restId);
        if (menuitems)
          setMenuItems(menuitems);
      }
    };

    const fetchOrders = async () => {
      if (restId && user) {
        const orders = await getOrders(restId, user.uid);
        if (orders)
          setOrders(orders);
      }
    };
    const fetchCategoryItems = async () => {
      if(restId) {
      const categoryitems = await getAllCategories(restId);
        if (categoryitems)
          setCategories(categoryitems);
      }
    }
    fetchCategoryItems();
    fetchMenuItems();
    fetchOrders();

  }, [restId, user])

  const handleSendMessage = () => {
    if (inputFieldMessage.trim()) {
      callGpt(inputFieldMessage);
      setInputFieldMessage('');
    }
  };

  const handleAddToCart = () => {
      clearCart();
      parsedOrder.map(async (item) => {
        const menuItem = await getSingleMenuItem(restId, item.id);
        if (menuItem) {
          const cartItem = {
            id: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            calories: menuItem.calories,
            selectedCustomizations: [],
            quantity: Number(item.quantity),
            note: '',
          };
          addToCart(cartItem);
        }
      });
      setAIClassification("");
      router.push("/mycart");
    }

  if (!isAssistant && (!user || orders && menuItems && menuItems[0]) ) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
        {/* Menu Section */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, paddingBottom: 1, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0', }}>
          <Typography sx={{ color: "black" }} variant="h5">
            Restaurant ({restId})
          </Typography>
          <IconButton
            size="large"
            className="sparkling-button"
            onClick={() => setIsAssistant(true)}
          >
            <AutoAwesomeIcon />
          </IconButton>
        </Box>
        {orders.length > 0 && (() => {
          const lastPendingOrder = orders[0].status !== "Done" ? orders[0] : null
          return lastPendingOrder ? (
            <Button onClick={() => router.push(`/myorders/${lastPendingOrder.id}`)} variant="outlined" sx={{ borderWidth: '2px', borderColor: '#0066c4', display: 'flex', color: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', margin: 2, background: "linear-gradient(-30deg, #8ce0ff 40%, #8cc8ff 60%)", padding: 2.5, borderRadius: 2 }}>
              <Typography
                sx={{
                  fontWeight: '',
                  fontSize: 18,
                }}
              >
                Order #{orders.length} On-going
              </Typography>
              <Chip label={lastPendingOrder.status} sx={{ backgroundColor: getStatusChipColor(lastPendingOrder.status), color: 'white' }} variant="outlined" />
              <ChevronRightIcon />
            </Button>
          ) : null;
        })()}

        {/* Categories Section */}
        <Container sx={{marginLeft: 0 }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <Typography variant="h5" sx={{ marginTop: 1 }}>
              Categories
            </Typography>
            <Button sx={{ paddingTop: 2 }} onClick={() => router.push("/categories")}>
              <Typography
                variant="subtitle2"
                sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
              >
                See All <ChevronRightIcon sx={{ paddingTop: 1, marginBottom: '12px' }} />
              </Typography>
            </Button>
          </Box>
        </Container>

        {/* Scrollable Images Section for Categories */}
        <div style={{
          display: 'flex',
          overflowX: 'scroll',
          flexDirection: 'row',
          paddingLeft: '16px',
          paddingRight: '16px',
          paddingTop: '6px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          width: '100%',
          alignItems: 'top', justifyContent: 'flex-start' 
        }}>
          {categories.map((category) => (
            <div key={category.name} style={{
              textAlign: 'center',
              margin: '5px',
              width: '80px',
              flexShrink: 0
            }}
            onClick={() => router.push(`/categories/${category.id}`)}
            >
              <img
                src={category.imageURL}
                alt={category.name}
                style={{
                  width: '80px',
                  height: '80px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                }}
              />
              <div style={{ fontSize: '0.75rem', color: '#000' }}>{category.name}</div>
            </div>
          ))}
        </div>
        {/* Promotions Section */}
        {menuItems[0] &&
        <Container sx={{ marginTop: 2, marginBottom: 2, marginLeft: 0 }}>
          <Box component='button' onClick={() => router.push(`/menuItems/${menuItems[0].id}`)} className="promotions-box" sx={{ width: '100%'  }}>
            <Box sx={{ display: "flex", flexDirection: "column"}}>
              <Typography sx={{ fontWeight: "bolder", fontSize: 22, marginBottom: 1 }} variant="h6">
               {menuItems[0].name}
              </Typography>
              <Typography sx={{ fontWeight: "bolder", marginBottom: "7px", marginLeft: 0 }} variant="body1">
                Free Can of Soda
              </Typography>
              {user && (
              <Typography sx={{ marginLeft: 0 }} variant="body2">
                Just for ${(menuItems[0].price + 2).toFixed(2)}
              </Typography>)}
            </Box>
            <img
              src={menuItems[0].imageURL}
              alt={menuItems[0].name}
              style={{
                width: "100px",
                height: "100px",
                borderRadius: "8px",
                objectFit: 'cover'
              }}
            />
          </Box>
        </Container>}


        {/* Popular Items Section */}
        <Container sx={{marginLeft: 0 }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" sx={{ paddingTop: 1 }}>Popular</Typography>
            <Button sx={{ paddingTop: 2 }} onClick={() => router.push("/categories")}>
              <Typography
                variant="subtitle2"
                sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
              >
                See All <ChevronRightIcon sx={{ paddingTop: 1, marginBottom: '12px' }} />
              </Typography>
            </Button>
          </Box>
        </Container>

        {/* Scrollable Images Section for Popular Items */}
        <div style={{
          display: 'flex',
          overflowX: 'scroll',
          flexDirection: 'row',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          padding: '16px',
          width: '100%',
          boxSizing: 'border-box',
          alignItems: 'top', justifyContent: 'flex-start' 
        }}>
          {menuItems
            .map((item) => {
              return (
                <Box key={item.id} onClick={() => router.push(`/menuItems/${item.id}`)}>
                  <div
                    style={{
                      textAlign: 'center',
                      marginRight: '20px',
                      width: '170px',
                      flexShrink: 0,
                      position: 'relative',
                    }}
                  >
                    <img
                      src={item.imageURL}
                      alt={item.name}
                      style={{
                        width: '170px',
                        height: '170px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                      }}
                    />

                    {/* Add to Cart Button */}
                    {user && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '10px',
                        right: '10px',
                        backgroundColor: 'white',
                        color: '#462B9C',
                        borderRadius: '50%',
                        padding: '8px',
                        cursor: 'pointer',
                      }}
                    >
                      <AddShoppingCartIcon />
                    </div>)}
                  </div>
                  <Typography sx={{ textAlign: 'center' }}>{item.name}</Typography>
                </Box>
              );
            }
            )
            .filter(Boolean)}
        </div>
      </Box>
    )
  }else if(isAssistant) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", width: "100%", height: "84vh" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, paddingBottom: 1, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0' }}>
          <Typography sx={{ color: "black", fontWeight: 'bolder' }} variant="h5">
            ServAI Assistant
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 2 }}>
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

        <Box sx={{ flexGrow: 1, overflowY: "auto", padding: 2 }}  ref={chatContainerRef}>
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
                  {item.message}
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
                      <Box sx={{ display: "flex", flexDirection: "row", gap: 2, marginTop: 2 }}>
                        <Button onClick={handleAddToCart} sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }}>
                          Go to Cart 🛒
                        </Button>
                      </Box>
                    )}
                    {AIClassification === "order tracking" && (
                      <Button sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }} onClick={() => {setChatMessages([...chatMessages, 
                                                                                                                            {message: "Waiter Has been notified, please allow few minutes for them to arrive at your table." ,
                                                                                                                             timestamp: new Date().toISOString(), 
                                                                                                                             isCustomer: false}]); setAIClassification("")}}>Call Waiter 💁</Button>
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
        <Box sx={{ display: "flex", alignItems: "center", padding: 2, borderTop: "1px solid #d0d0d0" }}>
          {!isListening ?
          <TextField
            variant="outlined"
            fullWidth
            placeholder="Type your message..."
            sx={{ marginRight: 2 }}
            value={inputFieldMessage}
            onChange={(e) => setInputFieldMessage(e.target.value)}
          />
          :
          <AudioWaveformWithSpeech/>
          }
          {!isListening  && 
          (<IconButton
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
          </IconButton>)}
          <IconButton
            size="large"
            sx={{
              marginLeft: 1,
              borderRadius: '50%',
              backgroundColor: isListening ? '#5E3BBF' : '#462B9C',
              color: 'white',
              '&:hover': { backgroundColor: isListening ? '#4b37a3' : '#5E3BBF' }
            }}
            onClick={isListening ? stopListening : startListening}
          >
            {isListening ? <StopIcon /> : <MicIcon />}
          </IconButton>
        </Box>
      </Box>
      )
  } else {
    return (
      <LoadingAnimation />
    )
  }
};

export default Home;
