"use client";
import React from "react";
import { Box, Typography, IconButton, Grid, Container, Button, Chip } from "@mui/material";
import MicIcon from '@mui/icons-material/Mic';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import "./promotion.css";
import { useRouter } from "next/navigation";
import useMenuItems from "@/hooks/menuitem/useMenuItems";
import useOrders from "@/hooks/order/useOrders";
import { Category, MenuItem, Order } from "@/types/common";
import LoadingAnimation from "@/components/loading";
import { useTableSession } from "@/contexts/TableSessionContext";
import { useAuth } from "@/contexts/AuthContext";
import useCategories from "@/hooks/category/useCategories";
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


const Home = () => {
  const router = useRouter()
  const { user } = useAuth();
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([])
  const getOrders = useOrders();
  const getMenuItems = useMenuItems();
  const getAllCategories = useCategories()
  const [categories, setCategories] = React.useState<Category[]>([])
  const [orders, setOrders] = React.useState<Order[]>([])
  const [restId, setRestId] = React.useState("")
  const { restaurantId } = useTableSession();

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
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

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

  if (!user || orders && menuItems && menuItems[0] ) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>

        {/* Menu Section */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "7%", marginTop: 2, marginLeft: 2, marginRight: 3, borderBottomWidth: 1, borderBottomColor: '#d0d0d0', }}>
          <Typography sx={{ color: "black" }} variant="h5">
            Restaurant ({restId})
          </Typography>
          <IconButton size="large" sx={{ color: "black" }}>
            <MicIcon />
          </IconButton>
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
      </Box>
    )
  } else {
    return (
      <LoadingAnimation />
    )
  }
};

export default Home;
