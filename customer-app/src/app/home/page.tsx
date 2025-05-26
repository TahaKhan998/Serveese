"use client";
import React, { useRef } from "react";
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
import { Box, Typography, IconButton, Grid, Container, Button, Chip, TextField, Tooltip, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import "../home/home.css"
import { useRouter } from "next/navigation";
import useMenuItems from "@/hooks/menuitem/useMenuItems";
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ReplayIcon from '@mui/icons-material/Replay';
import useOrders from "@/hooks/order/useOrders";
import { Category, CustomizationSelection, MenuItem, Order } from "@/types/common";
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
import ai_orb from "../../../public/lotties/ai_orb.json";
import servai from "../../../public/lotties/servai.json";
import speechwaves from "../../../public/lotties/speechwaves.json";
import { useCart } from "@/contexts/cartContext";
import useSingleMenuItems from "@/hooks/menuitem/useSingleMenuItem";
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import useSpeechRecognition from "@/hooks/speechrecog/useSpeechRecognition";
import useOneMenuItemCustomizations from "@/hooks/customization/useOneMenuItemCustomizations";

const ai_loading_options = {
  animationData: ai_loading,
  loop: true,
  autoplay: true,
};

const ai_orb_options = {
  animationData: ai_orb,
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

import useSettings from "@/hooks/settings/useSettings";

const imgCDN: string = "https://res.cloudinary.com/your-cloud-name/image/fetch/q_auto,w_600/";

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
  isAud: boolean;
}


const Home = () => {
  const router = useRouter()
  const { user } = useAuth();
  const { callGpt, messages, refreshMessages, classification, isLoading, orderItems } = useAiChat();
  const [isAILoading, setIsAILoading] = React.useState(false);
  const [AIClassification, setAIClassification] = React.useState("");
  const [micVolume, setMicVolume] = React.useState(0);
  const [AIParsedOrder, setAIParsedOrder] = React.useState<any[]>([]);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([])
  const [aiButtonTT, setAiButtonTT] = React.useState(true)
  const watchOrders = useOrders();
  const getSingleMenuItem = useSingleMenuItems();
  const getOrders = useOrders();
  const getMenuItems = useMenuItems();
  const getAllCategories = useCategories()
  const [categories, setCategories] = React.useState<Category[]>([])
  const [orders, setOrders] = React.useState<Order[]>([])
  const [restId, setRestId] = React.useState("")
  const [aiDialog, setAiDialog] = React.useState(true)
  const [isAssistant, setIsAssistant] = React.useState(false)
  const [chatMessages, setChatMessages] = React.useState<ChatMassages[]>(messages);
  const [inputFieldMessage, setInputFieldMessage] = React.useState<string>('');
  const { restaurantId } = useTableSession();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const {addToCart, clearCart} = useCart();
  const { startListening, stopListening, isListening, transcript, volumeLevel } = useSpeechRecognition();
  const getOneMenuItemCustomizations = useOneMenuItemCustomizations()


  type PlaybackState = 'loading' | 'playing' | 'error' | null;
  const [playbackState, setPlaybackState] = React.useState<{ index: number | null, state: PlaybackState }>({ index: null, state: null });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const manualEndTriggeredRef = useRef<boolean>(false);
  const handlePlayToggleBackend = async (
      text: string,
      index: number,
      useOpenAI: boolean = false
  ) => {
      if (playbackState.index === index && (playbackState.state === 'loading' || playbackState.state === 'playing')) {
          if (audioRef.current) {
              audioRef.current.pause();
              audioRef.current.currentTime = 0;
              if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
                  URL.revokeObjectURL(audioRef.current.src);
              }
              audioRef.current = null;
          }
          setPlaybackState({ index: null, state: null });
          return;
      }
      if (audioRef.current) {
          audioRef.current.pause();
          if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
              URL.revokeObjectURL(audioRef.current.src);
          }
          audioRef.current = null;
          setPlaybackState((prev) => ({ index: prev.index, state: null }));
      }
      manualEndTriggeredRef.current = false;
      setPlaybackState({ index: index, state: 'loading' });
      try {
          const apiUrl = useOpenAI ? '/api/tts/openai' : '/api/tts';
          const requestBody = JSON.stringify({
              text: text,
              ...(useOpenAI && { voice: 'nova', model: null})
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
      } catch (error) {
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
      }
  };
  React.useEffect(() => {
      return () => {
          if (audioRef.current) {
              audioRef.current.pause();
              if (audioRef.current.src && audioRef.current.src.startsWith('blob:')) {
                  URL.revokeObjectURL(audioRef.current.src);
              }
              audioRef.current = null;
          }
      };
  }, []);

  React.useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);
  
  React.useEffect(() => {
    if (transcript) {
      callGpt(transcript, true);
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
    if (orderItems)
      setAIParsedOrder(orderItems);
  }, [orderItems])
  

  const fetchSettings = useSettings();
  const [orderUpdates, setOrderUpdates] = React.useState(false);

  React.useEffect(() => {
    const loadSettings = async () => {
      const settings = await fetchSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2");
      if (settings) {
        setOrderUpdates(settings.orderUpdates);
      }
    };

    loadSettings();
  }, []);
  

  React.useEffect(() => {
    if (restaurantId){
      console.log(restaurantId);
      setRestId(restaurantId);}
    else if (!restaurantId) {
      router.push("/table-sessions/H03JnQnTlEmFoKwE6Bkw");
    }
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

    let unsubscribe: (() => void) | undefined;
    if (restId && user) {
      unsubscribe = watchOrders(restId, user.uid, (updatedOrders) => {
        setOrders(updatedOrders);
      });
    }
    const fetchCategoryItems = async () => {
      if(restId) {
      const categoryitems = await getAllCategories(restId);
        if (categoryitems)
          setCategories(categoryitems);
      }
    }
    fetchCategoryItems();
    fetchMenuItems();
    return () => {
      if (unsubscribe) unsubscribe();
    };

  }, [restId, user])


  const handleSendMessage = () => {
    if (inputFieldMessage.trim()) {
      callGpt(inputFieldMessage, false);
      setInputFieldMessage('');
    }
  };

  const handleAddToCart = () => {
    if (!orderItems || orderItems.length === 0) {
      console.error("orderItems is not initialized or empty");
      return;
    }
    clearCart();
    console.log("orderItems", orderItems);
  
    orderItems.map(async (item) => {
      console.log("Processing order item: ", item);
  
      const menuItem = menuItems.find(food => food.name.toLowerCase() === item.name.toLowerCase());
      console.log("Found menu item: ", menuItem);
  
      if (menuItem) {
        console.log("Fetching customizations for menu item: ", menuItem.name);
        const customization = await getOneMenuItemCustomizations(restId, { name: menuItem.name, customizationIds: menuItem.customizationIds });
        console.log("Fetched customizations: ", customization);
  
        if (menuItem) {
          console.log("Mapping menuItem customizations...");
          const mappedCustomizations = menuItem.customizationIds.map((customizationId) => {
            const matchedCustomization = customization?.find(custom => custom.id === customizationId);
            console.log("Matching customization for ID ", customizationId, ": ", matchedCustomization);
          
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
  
          console.log("Mapped customizations before filtering nulls: ", mappedCustomizations);
  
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
  
          console.log("Constructed cart item: ", cartItem);
  
          addToCart(cartItem);
          console.log("Added to cart: ", cartItem);
        }
      }
    });
  
    setAIClassification("");
    console.log("AI Classification reset");
  };
  
  
    

  if (!isAssistant && (!user || orders && menuItems && menuItems[0]) ) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
        {/* Menu Section */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, paddingBottom: 1, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0', }}>
          <Typography sx={{ color: "black" }} variant="h5">
            Restaurant ({restId})
          </Typography>
          {/* <IconButton
            size="large"
            className="sparkling-button"
            onClick={() => setIsAssistant(true)}
          >
            <AutoAwesomeIcon />
          </IconButton> */}
          
          <Tooltip disableHoverListener title="ServAI Assistant">
            <Box
              sx={{
                position: 'relative',
                width: 75,
                height: 75,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lottie
                onClick={() => user ? setIsAssistant(true):router.push("/login")}
                animationData={ai_orb_options.animationData}
                loop={ai_orb_options.loop}
                autoplay={ai_orb_options.autoplay}
                style={{
                  width: 60,
                  height: 60,
                  padding: 0,
                  margin: 0,
                  boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.5)',
                  borderRadius: '100%',
                  backgroundColor: '#462B9C',
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: 'white',
                  textShadow: '0px 0px 5px rgba(0, 0, 0, 1)',
                  fontSize: 14,
                  fontWeight: 'bold',
                  pointerEvents: 'none',
                }}
              >
                ServAI
              </Typography>
            </Box>
          </Tooltip>
        </Box>
        {/* Order Updates */}
        {orderUpdates && orders.length > 0 && (() => {
          const lastPendingOrder = orders[0].status !== "Done" ? orders[0] : null
          return lastPendingOrder ? (
            <Button onClick={() => router.push(`/myorders/${lastPendingOrder.id}`)}
            variant="outlined"
            sx={{ borderWidth: '2px',
             borderColor: '#0066c4', 
             display: 'flex', 
             color: '#fff', 
             flexDirection: 'row', 
             alignItems: 'center', 
             justifyContent: 'space-between', 
             margin: 2, 
             background: "linear-gradient(-30deg, #8ce0ff 40%, #8cc8ff 60%)", 
             padding: 2.5, borderRadius: 2 }}>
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
        {/* AI dialog indicating that by clicking the orb on top right you can access our AI Assistant ServAI to perform some main functions of our app using ai however you can achieve each of them manually as well */}
        <Dialog
          open={aiDialog}
          onClose={() => setAiDialog(false)}
          aria-labelledby="responsive-dialog-title"
          sx={{ zIndex: 9999 }}
        >
          <DialogTitle sx={{  fontSize: 20, fontWeight: "bolder" }}>
            ServAI Assistant
          </DialogTitle>
          <DialogContent sx={{ fontSize: 18, fontWeight: "bolder" }}>
            <Typography sx={{ fontSize: 16 }} variant="h6">
              Click the orb on top left to access ServAI Assistant
            </Typography>
            <Typography sx={{ fontSize: 16 }} variant="h6">
              You can ask for food suggestions, order tracking and more
            </Typography>
          </DialogContent>
          <DialogActions sx={{}}>
            <Button onClick={() => setAiDialog(false)} autoFocus sx={{ }}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    )
  }else if(isAssistant) {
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
                {item.isAud ? 
                  <Typography sx={{ color: "gray", fontWeight: 'bolder', whiteSpace: "pre-line" }}>
                    🎤{item.message}🎤
                  </Typography> :
                  <Typography sx={{ color: "black", whiteSpace: "pre-line" }}>
                    {item.message.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
                      part.startsWith("**") && part.endsWith("**") ? (
                        <b key={i}>{part.slice(2, -2)}</b>
                      ) : (
                        <React.Fragment key={i}>{part}</React.Fragment>
                      )
                    )}
                  </Typography>
                }
                <Typography
                  sx={{
                    color: "#888",
                    fontSize: "0.65rem",
                    marginTop: "4px",
                  }}
                >
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Typography>
                {!item.isCustomer && index === chatMessages.length - 1 && AIClassification === "" && (
                  <>
                      <>
                        <Button onClick={() => {setInputFieldMessage("Can you suggest me a soury dish?"); handleSendMessage}} sx={{ backgroundColor: "#462B9C", color: "white",marginTop:2, width: "100%" }}>
                          Food Suggestion Demo 🍔
                        </Button>
                      </>
                  </>
                )}
                {!item.isCustomer && index === chatMessages.length - 1 && AIClassification !== "" && (
                  <>
                    {AIClassification === "placing order" && (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 2 }}>
                        <Button onClick={handleAddToCart} sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }}>
                          Add to Cart 🛒
                        </Button>
                        <Button onClick={() => {setInputFieldMessage("When will my order arrive im super hungry?"); handleSendMessage}} sx={{ backgroundColor: "#462B9C", color: "white",marginTop:2, width: "100%" }}>
                          Order Track Demo ⏲️
                        </Button>
                      </Box>
                    )}
                    {AIClassification === "order tracking" && (
                      <>
                      <Button sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }} onClick={() => {setChatMessages([...chatMessages, 
                                                                                                                            {message: "Waiter Has been notified, please allow few minutes for them to arrive at your table." ,
                                                                                                                             timestamp: new Date().toISOString(), 
                                                                                                                             isCustomer: false, isAud: false}]); setAIClassification("")}}>Call Waiter 💁</Button>
                                                                                                                             <Button onClick={() => {setInputFieldMessage("Shoot me some chili recommendations."); handleSendMessage}} sx={{ backgroundColor: "#462B9C", color: "white", marginTop:2, width: "100%" }}>
                                                                                                                             Food Suggestion Demo 🍔
                        </Button></>
                                                                                                                             
                    )}
                    {AIClassification === "suggestions" && (
                      <><Button
                        onClick={() => {
                          router.push("/categories");
                          setIsAssistant(false);
                        }}
                        sx={{ backgroundColor: "#462B9C", color: "white", width: "100%" }}
                      >
                        See All ↗️
                      </Button>
                      <Button onClick={() => {setInputFieldMessage("Give me a Bacon burger with mayo and barbeque sauce, and a pizza pepperoni, regular crust, small size, with salami on top, and a coke."); handleSendMessage}} sx={{ backgroundColor: "#462B9C", color: "white",marginTop:2, width: "100%" }}>
                        Order Placement Demo 📃
                      </Button></>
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
                  onClick={() => handlePlayToggleBackend(item.message, index,true)}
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
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 2, borderTop: "1px solid #d0d0d0" }}>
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
          <Box sx={{marginLeft: 6}}>
            <Lottie
              animationData={speechwaves_options.animationData}
              loop={speechwaves_options.loop}
              autoplay={speechwaves_options.autoplay}
              style={{ width: 120, height: 'auto' }}
            />
          </Box>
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
