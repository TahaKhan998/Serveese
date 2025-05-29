"use client";
import React, { useRef } from "react";
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
import { Box, Typography, Container, Button, Chip, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, ToggleButton, ToggleButtonGroup, Skeleton } from "@mui/material";
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import "./home.css"
import { useRouter } from "next/navigation";
import useMenuItems from "@/hooks/menuitem/useMenuItems";
import useOrders from "@/hooks/order/useOrders";
import { Category, MenuItem, Order } from "@/types/common";
import LoadingAnimation from "@/components/loading";
import { useTableSession } from "@/contexts/TableSessionContext";
import { useAuth } from "@/contexts/AuthContext";
import useCategories from "@/hooks/category/useCategories";
import dynamic from "next/dynamic";
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import ai_loading from "../../../public/lotties/ai_loading.json";
import ai_orb from "../../../public/lotties/ai_orb.json";
import servai from "../../../public/lotties/servai.json";
import speechwaves from "../../../public/lotties/speechwaves.json";
import TextsmsIcon from '@mui/icons-material/Textsms';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import useSettings from "@/hooks/settings/useSettings";
import AIAssistant from "@/components/AiAssistant";
import ImageWithSkeleton from "@/components/ImageWithSkeleton"; // Import the new component

const ai_orb_options = {
  animationData: ai_orb,
  loop: true,
  autoplay: true,
};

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

type AssistantMode = 'text' | 'audio';

// Skeleton Components
const CategorySkeleton = () => (
  <Box sx={{ textAlign: 'center', margin: '5px', width: '80px', flexShrink: 0 }}>
    <Skeleton variant="rectangular" width={80} height={80} sx={{ borderRadius: '8px' }} />
    <Skeleton variant="text" width={60} sx={{ margin: 'auto', mt: 0.5 }} />
  </Box>
);

const PopularItemSkeleton = () => (
  <Box sx={{ textAlign: 'center', marginRight: '20px', width: '170px', flexShrink: 0 }}>
    <Skeleton variant="rectangular" width={170} height={170} sx={{ borderRadius: '8px' }} />
    <Skeleton variant="text" width={100} sx={{ margin: 'auto', mt: 0.5 }} />
  </Box>
);

const PromotionSkeleton = () => (
  <Box sx={{
    width: '100%',
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 2,
    borderRadius: '8px',
    background: '#f0f0f0' // A light background for the skeleton container
  }}>
    <Box sx={{ display: "flex", flexDirection: "column" }}>
      <Skeleton variant="text" width={150} height={30} />
      <Skeleton variant="text" width={100} height={20} />
      <Skeleton variant="text" width={80} height={20} />
    </Box>
    <Skeleton variant="rectangular" width={100} height={100} sx={{ borderRadius: '8px' }} />
  </Box>
);


const Home = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [isAssistant, setIsAssistant] = React.useState(false);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [restId, setRestId] = React.useState("");
  const [showModeSelection, setShowModeSelection] = React.useState(false);
  const [selectedMode, setSelectedMode] = React.useState<AssistantMode>('text');

  // Loading states for each section
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(true);
  const [isLoadingMenuItems, setIsLoadingMenuItems] = React.useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = React.useState(true);


  const watchOrders = useOrders();
  const getMenuItems = useMenuItems();
  const getAllCategories = useCategories();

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

  const { restaurantId } = useTableSession();

  React.useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId]);


  React.useEffect(() => {
    const fetchMenuItemsData = async () => {
      if (restId) {
        setIsLoadingMenuItems(true);
        const menuitems = await getMenuItems(restId);
        if (menuitems)
          setMenuItems(menuitems);
        setIsLoadingMenuItems(false);
      }
    };

    let unsubscribe: (() => void) | undefined;
    if (restId && user) {
      setIsLoadingOrders(true);
      unsubscribe = watchOrders(restId, user.uid, (updatedOrders) => {
        setOrders(updatedOrders);
        setIsLoadingOrders(false);
      });
    } else if (!user) { // If no user, no orders to fetch initially
      setIsLoadingOrders(false);
    }

    const fetchCategoryItemsData = async () => {
      if (restId) {
        setIsLoadingCategories(true);
        const categoryitems = await getAllCategories(restId);
        if (categoryitems)
          setCategories(categoryitems);
        setIsLoadingCategories(false);
      }
    }

    fetchCategoryItemsData();
    fetchMenuItemsData();

    return () => {
      if (unsubscribe) unsubscribe();
    };

  }, [restId, user]);

  const handleOpenAssistant = () => {
    setShowModeSelection(true);
  };

  const handleModeSelect = (mode: AssistantMode) => {
    setSelectedMode(mode);
    setShowModeSelection(false);
    setIsAssistant(true);
  };

  // If the overall data isn't loaded and not in assistant mode, show global loading
  if (!isAssistant && (isLoadingCategories || isLoadingMenuItems || isLoadingOrders)) {
    return <LoadingAnimation />;
  }

  // Once initial data is loaded or in assistant mode, render the main content
  return (
    <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
      {isAssistant ? (
        <AIAssistant setIsAssistant={setIsAssistant} router={router} initialMode={selectedMode} />
      ) : (
        <>
          {/* Menu Section */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, paddingBottom: 1, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0', }}>
            <Typography sx={{ color: "black" }} variant="h5">
              Restaurant ({restId})
            </Typography>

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
                  onClick={handleOpenAssistant}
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
                sx={{
                  borderWidth: '2px',
                  borderColor: '#0066c4',
                  display: 'flex',
                  color: '#fff',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  margin: 2,
                  background: "linear-gradient(-30deg, #efc9e9 40%, #dfc7f6 60%)",
                  padding: 2.5, borderRadius: "12px"
                }}>
                <Typography
                  sx={{
                    fontWeight: '',
                    fontSize: 18,
                    color: "#000"
                  }}
                >
                  Order #{orders.length} On-going
                </Typography>
                <Box>
                  <Chip label={lastPendingOrder.status} sx={{ backgroundColor: getStatusChipColor(lastPendingOrder.status), color: 'white' }} variant="outlined" />
                  <ChevronRightIcon sx={{color: "#000"}} />
                </Box>
              </Button>
            ) : null;
          })()}

          {/* Categories Section */}
          <Container sx={{ marginLeft: 0 }}>
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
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
            {isLoadingCategories ? (
              Array.from(new Array(5)).map((_, index) => <CategorySkeleton key={index} />)
            ) : (
              categories.map((category) => (
                <div key={category.name} style={{
                  textAlign: 'center',
                  margin: '5px',
                  width: '80px',
                  flexShrink: 0
                }}
                  onClick={() => router.push(`/categories/${category.id}`)}
                >
                  <ImageWithSkeleton
                    src={category.imageURL}
                    alt={category.name}
                    width={80}
                    height={80}
                    borderRadius="8px"
                  />
                  <div style={{ fontSize: '0.75rem', color: '#000' }}>{category.name}</div>
                </div>
              ))
            )}
          </div>

          {/* Promotions Section */}
          {isLoadingMenuItems ? (
            <Container sx={{ marginTop: 2, marginBottom: 2, marginLeft: 0 }}>
              <PromotionSkeleton />
            </Container>
          ) : (
            menuItems[0] &&
            <Container sx={{ marginTop: 2, marginBottom: 2, marginLeft: 0 }}>
              <Box component='button' onClick={() => router.push(`/menuItems/${menuItems[0].id}`)} className="promotions-box" sx={{ width: '100%' }}>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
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
                <ImageWithSkeleton
                  src={menuItems[0].imageURL}
                  alt={menuItems[0].name}
                  width="100px"
                  height="100px"
                  borderRadius="8px"
                />
              </Box>
            </Container>
          )}


          {/* Popular Items Section */}
          <Container sx={{ marginLeft: 0 }}>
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
            {isLoadingMenuItems ? (
              Array.from(new Array(3)).map((_, index) => <PopularItemSkeleton key={index} />)
            ) : (
              menuItems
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
                        <ImageWithSkeleton
                          src={item.imageURL}
                          alt={item.name}
                          width={170}
                          height={170}
                          borderRadius="8px"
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
                })
                .filter(Boolean)
            )}
          </div>

          {/* Mode Selection Dialog */}
          <Dialog open={showModeSelection} onClose={() => setShowModeSelection(false)}>
            <DialogTitle>Choose Assistant Mode</DialogTitle>
            <DialogContent sx={{ display: 'flex', justifyContent: 'center', padding: 2 }}>
              <ToggleButtonGroup
                value={selectedMode}
                exclusive
                onChange={(e, newMode) => newMode && setSelectedMode(newMode)}
                aria-label="assistant mode selection"
                sx={{
                  '& .MuiToggleButton-root': {
                    width: '120px',
                    height: '100px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 1,
                    border: '1px solid #d0d0d0',
                    borderRadius: '8px',
                    margin: '0 8px',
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
                  <TextsmsIcon sx={{ fontSize: 40 }} />
                  <Typography variant="button">Text</Typography>
                </ToggleButton>
                <ToggleButton value="audio" aria-label="audio mode">
                  <RecordVoiceOverIcon sx={{ fontSize: 40 }} />
                  <Typography variant="button">Audio</Typography>
                </ToggleButton>
              </ToggleButtonGroup>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setShowModeSelection(false)} color="primary">
                Cancel
              </Button>
              <Button onClick={() => handleModeSelect(selectedMode)} sx={{ backgroundColor: "#462B9C" }} variant="contained">
                Start Chat
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Box>
  );
};

export default Home;