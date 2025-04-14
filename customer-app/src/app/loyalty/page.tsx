'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import { useRouter } from "next/navigation";
import { useTableSession } from '@/contexts/TableSessionContext';
import useMenuItems from '@/hooks/menuitem/useMenuItems';
import { Earned, Earning, Loyalty, MenuItem, Restaurant, Reward, Rewarded } from '@/types/common';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import useEarning from '@/hooks/loyalty/earn/useEarning';
import { Timestamp } from 'firebase/firestore';
import useRestaurant from '@/hooks/restaurant/useRestaurant';
import useCustomerEarned from '@/hooks/loyalty/earn/useCustomerEarned';
import useReward from '@/hooks/loyalty/reward/useReward';
import useAddOrUpdateLoyalty from '@/hooks/loyalty/useAddOrUpdateLoyalty';
import useLoyalty from '@/hooks/loyalty/useLoyalty';
import useAddRewarded from '@/hooks/loyalty/reward/useAddRewarded';
import useSettings from '@/hooks/settings/useSettings';

// Loyalty Tier Interface
interface LoyaltyTier {
  name: string;
  minPoints: number;
  color: string;
  textColor: string;
  emoji: string;
  description: string;
}


const tiers =  [
    { 
      id: '1',
      name: 'Taste Explorer', 
      minPoints: 0, 
      color: 'bg-red-100', 
      textColor: 'text-red-800',
      emoji: '🍕',
      description: 'Just getting started!',
      perk: '1.1x Points on all orders'
    },
    { 
      id: '2',
      name: 'Bite Boss', 
      minPoints: 500, 
      color: 'bg-orange-100', 
      textColor: 'text-orange-800',
      emoji: '🧀',
      description: 'Food Enthusiast!',
      perk: '1.25x Points on all orders'
    },
    { 
      id: '3',
      name: 'The Dine Divine', 
      minPoints: 1000, 
      color: 'bg-yellow-100', 
      textColor: 'text-yellow-800',
      emoji: '🏆',
      description: 'Ultimate Food Lover!',
      perk: '1.5x Points on all orders'
    }
  ];

  const garlicBread : MenuItem = {
    id: "2DRM3irIBNqkSr3MYvDn",
    name: "Garlic Bread",
    price: 9.99,
    calories: 320,
    categoryId: "randomID1",
    customizationIds: ["randomID2","randomID3"],
    description: "random description",
    addedBy: "some user",
    dateAdded: new Date(),
    imageURL: "https://images.unsplash.com/photo-1558679582-7fe9071024c9?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    isAvailable: true,
  }
  const pizza : MenuItem = {
    id: "iH6tNKXRnpLQnetlHMBK",
    name: "Margherita Pizza",
    price: 19.99,
    calories: 540,
    categoryId: "randomID4",
    customizationIds: ["randomID5","randomID6"],
    description: "random description",
    addedBy: "another user",
    dateAdded: new Date(),
    imageURL: "https://images.unsplash.com/photo-1600028068383-ea11a7a101f3?q=80&w=2574&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    isAvailable: true,
  }

export default function MultiRestaurantLoyaltyPage() {
  const [unlockedRewards, setUnlockedRewards] = useState<string[]>([]);
  const [animatePoints, setAnimatePoints] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'use' | 'earn'>('use');
  const { restaurantId } = useTableSession();
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([]);
  const getMenuItems = useMenuItems();
  const [userpoint, setUserpoint] = useState(0); 
  const router = useRouter()
  const [earnings, setEarnings] = React.useState<Earning[]>([]);
  const [customerEarned, setCustomerEarned] = React.useState<Earned[]>([]);
  const [rewards, setRewards] = React.useState<Reward[]>([]);
  const [loyalty, setLoyalty] = React.useState<Loyalty|null>(null)
  const [customerRewarded, setCustomerRewarded] = React.useState<Rewarded[]>([]);
  const [restaurant, setRestaurant] = React.useState<Restaurant | null>(null);
  const [royaltySettings, setRoyaltySettings] = React.useState(true);
  const [infoDialog, setInfoDialog] = React.useState(true);
  const getEarnings = useEarning();
  const getCustomerEarned = useCustomerEarned();
  const getRestaurant = useRestaurant();
  const getRewards = useReward();
  const getLoyalty = useLoyalty();
  const addOrUpdateLoyalty = useAddOrUpdateLoyalty();
  const addRewarded = useAddRewarded();
  const getSettings = useSettings();

  React.useEffect(() => {
    if (loyalty && loyalty.totalPoints !== userpoint)
      setUserpoint(loyalty.totalPoints) 
  }, [loyalty])

  React.useEffect(() => {
    const fetchRestaurant = async () => {
      if (restaurantId) {
        const fetchedRestaurant = await getRestaurant(restaurantId);
        if (fetchedRestaurant)
          setRestaurant(fetchedRestaurant);
      }
    };
    fetchRestaurant();
    
    const fetchLoyaltySetting = async () => {
      const fetchedSettings = await getSettings("M3E7fZ8LhWZIL4uhb8msP58qq7V2");
      if (fetchedSettings){
        setRoyaltySettings(fetchedSettings.loyaltyOffers);
      }
    }
    fetchLoyaltySetting();

    const fetchLoyalty = async () => {
      if (restaurantId) {
        const fetchedLoyalty = await getLoyalty("M3E7fZ8LhWZIL4uhb8msP58qq7V2",restaurantId);
        if (fetchedLoyalty)
          setLoyalty(fetchedLoyalty);
          
      }
    };
    fetchLoyalty();
    const fetchRewards = async () => {
      if (restaurantId) {
        const fetchedRewards = await getRewards(restaurantId);
        if (fetchedRewards)
          setRewards(fetchedRewards);
      }
    };
    fetchRewards();
    const fetchEarnings = async () => {
      if (restaurantId) {
        const fetchedEarnings = await getEarnings(restaurantId);
        if (fetchedEarnings)
          setEarnings(fetchedEarnings);
      }
    };
    fetchEarnings();
    const fetchCustomerEarnings = async () => {
      if (restaurantId) {
        const fetchedEarned = await getCustomerEarned("M3E7fZ8LhWZIL4uhb8msP58qq7V2",restaurantId);
        if (fetchedEarned)
          setCustomerEarned(fetchedEarned);
      }
    };
    fetchCustomerEarnings();
    const fetchMenuItems = async () => {
      if (restaurantId) {
        const menuitems = await getMenuItems(restaurantId);
        if (menuitems)
          setMenuItems(menuitems);
      }
    };
    fetchMenuItems();
  }, [restaurantId]);

  const currentTier = tiers.reduce((prev, current) => 
    userpoint >= current.minPoints ? current : prev
  );

  const nextTier = tiers.find(tier => tier.minPoints > userpoint);
  const tierProgress = nextTier 
    ? ((userpoint - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100 
    : 100;

  const claimReward = async (rewardId: string) => {
    const reward = rewards.find(r => r.id === rewardId);
    if (reward && userpoint >= reward.pointsRequired && restaurantId) {
      const updatedLoyalty = await addOrUpdateLoyalty("M3E7fZ8LhWZIL4uhb8msP58qq7V2", -1*reward.pointsRequired, restaurantId);
      await addRewarded("M3E7fZ8LhWZIL4uhb8msP58qq7V2", reward, restaurantId);
      setUserpoint(userpoint - reward.pointsRequired);
      if (updatedLoyalty)
        setLoyalty(updatedLoyalty);
      
      setUnlockedRewards([...unlockedRewards, rewardId]);
      setAnimatePoints(true);

      setTimeout(() => setAnimatePoints(false), 600);
    }
  };


  return (
  <Box className="min-h-screen p-6">
    {!royaltySettings ? (
      <Box className="max-w-xl mx-auto text-center p-6 bg-white shadow-lg rounded-xl">
        <Typography className="text-xl font-semibold text-gray-800">
          Loyalty offers are turned off in your settings.
        </Typography>
        <Typography className="text-gray-600 mt-2">
          Please enable them to view this page.
        </Typography>
      </Box>
    ) : (
      <Box className="max-w-xl mx-auto">
          <Box className="flex justify-center mb-6 space-x-4 ">
            <motion.button
              key="use"
              onClick={() => setSelectedTab('use')}
              whileHover={{ scale: 1.05 }}
              className={`
                flex items-center space-x-2 p-3 rounded-xl  
                ${selectedTab === 'earn'
                    ? 'bg-purple-200/50 shadow-lg' 
                    : 'bg-[#5E2DBF] shadow-xl'}
                transition-all duration-300
              `}
            >
              <Typography className={`font-semibold text-2xl  ${selectedTab === 'earn'
                  ? '' 
                  : 'text-white'}`}>Use </Typography>
              <Typography className="font-semibold text-4xl">💸</Typography>
            </motion.button>
            <motion.button
              key="earn"
              onClick={() => setSelectedTab('earn')}
              whileHover={{ scale: 1.05 }}
              className={`
                flex items-center space-x-2 p-3 rounded-xl 
                ${selectedTab === 'use'
                    ? 'bg-purple-200/50 shadow-lg' 
                  : 'bg-[#5E2DBF] shadow-xl'}
                transition-all duration-300
              `}
            >
              <Typography className={`font-semibold text-2xl  ${selectedTab === 'use'
                  ? '' 
                  : 'text-white'}`}>Earn </Typography>
              <Typography className="font-semibold text-4xl">🤑</Typography>
            </motion.button>
          </Box>
        <motion.div 
          key={restaurantId}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white shadow-2xl rounded-3xl overflow-hidden"
        >
          <Box className={`bg-purple-100 p-6 text-center relative overflow-hidden`}>
            <motion.div 
              animate={{ rotate: animatePoints ? [0, 10, -10, 0] : 0 }}
              transition={{ duration: 0.5 }}
            >
              
              <Box className="text-6xl absolute top-4 right-4 opacity-60">
                {currentTier.emoji}
              </Box>
              
              <CardGiftcardIcon className="w-16 h-16 mx-auto mb-4 text-purple-600" />
              <h1 className="text-3xl font-bold text-gray-800">{restaurant?.name} Loyalty</h1>
              
              <motion.div 
                initial={{ scale: 1 }}
                animate={{ scale: animatePoints ? 1.2 : 1 }}
                className="flex justify-center items-center mt-4"
              >
                <Typography onClick={() => setUserpoint(parseInt((1500 * Math.random()).toFixed(0), 10))} className="text-4xl font-extrabold text-gray-900">
                  {userpoint}
                </Typography>
                <Typography className="ml-2 text-lg text-gray-600">Points</Typography>
              </motion.div>
              
              <motion.div 
                onClick={() => setDialog(true)}
                className={`mt-2 inline-block px-3 py-1 rounded-full ${currentTier.textColor} ${currentTier.color}`}
              >
                {currentTier.name + "ℹ️"}
              </motion.div>
              
            </motion.div>
          </Box>
          
          {nextTier ? (
            <Box className="p-6">
              <Box className="flex justify-between text-sm text-gray-600 mb-2">
                <Typography>{currentTier.name}</Typography>
                <Typography>{nextTier.name}</Typography>
              </Box>
              <Box className="w-full bg-gray-200 rounded-full h-2.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${tierProgress}%` }}
                  className="bg-purple-500 h-2.5 rounded-full"
                ></motion.div>
              </Box>
              <Typography className="text-sm text-gray-600 mt-2">
                {nextTier ? `${nextTier.minPoints - userpoint} points to ${nextTier.name}` : 'Max Tier Reached'}
              </Typography>
            </Box>
          )
          :
          (
            <Box className="p-6">
              <Box className="flex text-sm justify-center text-gray-600 mb-2">
                <Typography>🏆{currentTier.name}🏆</Typography>
              </Box>
              <Box className="w-full bg-gray-200 rounded-full h-2.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `100%` }}
                  className="bg-purple-500 h-2.5 rounded-full"
                ></motion.div>
              </Box>
              <Box className="flex text-sm justify-center text-gray-600 mt-1">
                <Typography className="">
                    {'Max Tier Reached'}
                </Typography>
              </Box>
            </Box>
          )
          }

          {selectedTab === 'use' ? 
          <Box className="p-2">
            <h2 className="text-2xl font-bold mb-4 text-center">Unlock Delicious Rewards!</h2>
            <AnimatePresence>
              {rewards.map((reward) => (
                <motion.div 
                  key={reward.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  whileHover={{ scale: 1.01 }}
                  className={`
                    flex items-center justify-between p-4 rounded-xl mb-4
                    ${userpoint >= reward.pointsRequired 
                      ? 'bg-purple-100' 
                      : 'bg-gray-100 opacity-60'}
                    transition-all duration-300
                  `}
                >
                  <Box className="flex items-center space-x-4">
                    <img alt="" className="w-16 h-16 rounded-2xl" src={reward.imageUrl}/>
                    <Box>
                      <h3 className="font-semibold">{reward.menuItemName}</h3>
                      <Typography className="text-sm text-gray-600">{reward.description}</Typography>
                      <Typography className="text-sm text-purple-600">{reward.pointsRequired} Points</Typography>
                    </Box>
                  </Box>
                  <Button 
                    onClick={() => claimReward(reward.id)}
                    disabled={userpoint < reward.pointsRequired}
                    className={`
                      px-2 py-1 rounded-lg 
                      ${userpoint >= reward.pointsRequired 
                        ? 'bg-purple-500 text-white' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'}
                      transition-all duration-300
                    `}
                  >
                    Claim
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          </Box>
              :
          <Box className="p-2">
            <h2 className="text-2xl font-bold mb-4 text-center">Earn Points Easily!</h2>
            <AnimatePresence>
              {earnings.map((earning) => (
                <motion.div 
                  key={earning.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  whileHover={{ scale: 1.05 }}
                  className={`
                    flex items-center justify-between p-4 rounded-xl mb-4
                    ${!customerEarned.some((earned) => earned.id === earning.id)
                      ? 'bg-purple-100' 
                      : 'bg-gray-100 opacity-60'}
                    transition-all duration-300
                  `}
                >
                  <Box className="flex items-center space-x-4">
                    <Box className="text-4xl">{!customerEarned.some((earned) => earned.earningId === earning.id) ? "💰" : "✅"}</Box>
                    <Box>
                      <h3 className="font-semibold">Earn {earning.points} points</h3>
                      <Typography className="text-sm text-gray-600">{earning.description}</Typography>
                      <Typography className="text-sm text-purple-600">Expires {earning.validUntil instanceof Timestamp
                                                                              ? earning.validUntil.toDate().toLocaleDateString() 
                                                                              : earning.validUntil.toLocaleDateString()}</Typography>
                    </Box>
                  </Box>
                </motion.div>
              ))}
            </AnimatePresence>
          </Box>}
        </motion.div>
      </Box>
    )}
      <Dialog
      open={dialog}
      onClose={() => setDialog(false)}
      aria-labelledby="loyalty-program-dialog-title"
      className="p-4"
      PaperProps={{
        className: 'rounded-xl shadow-lg',
      }}
    >
      <DialogTitle
        id="loyalty-program-dialog-title"
        className="text-2xl font-bold text-center pb-2"
      >
        Loyalty Program Tiers
      </DialogTitle>
      <DialogContent className="space-y-6 px-6 py-4">
        {tiers.map((tier) => (
          <Box
            key={tier.id}
            className={`rounded-lg p-4 ${tier.color} ${tier.textColor} shadow-sm space-y-2 hover:shadow-md transition-shadow`}
          >
            <Box className="flex items-center space-x-3">
              <Typography className="text-4xl">{tier.emoji}</Typography>
              <Box>
                <h3 className="text-xl font-semibold">{tier.name}</h3>
                <Typography className="text-sm opacity-75">{tier.description}</Typography>
              </Box>
            </Box>
            <Box className="mt-2">
              <Typography className="text-sm font-medium">Min Points: {tier.minPoints}</Typography>
              <Typography className="text-sm italic">{tier.perk}</Typography>
            </Box>
          </Box>
        ))}
      </DialogContent>
      <DialogActions className="px-6 pb-4">
        <Button
          onClick={() => setDialog(false)}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg shadow transition-colors font-semibold"
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
    {/* Info Dialog that states that if you click on points it will change randomly to see differnt states for demo purposes */}
    <Dialog
      open={infoDialog}
      onClose={() => setInfoDialog(false)}
      aria-labelledby="info-dialog-title"
      className="p-4"
      PaperProps={{
        className: 'rounded-xl shadow-lg',
      }}
    >
      <DialogTitle
        id="info-dialog-title"
        className="text-2xl font-bold text-center pb-2"
      >
        Info
      </DialogTitle>
      <DialogContent className="space-y-6 px-6 py-4">
        <Typography className="text-lg text-gray-700">
          Click on the points to see them change randomly for demo purposes.
        </Typography>
        <Typography className="text-sm text-gray-500">
          This is just a demo feature to showcase the animation.
          <br />
          In a real application, the points would be fetched from a database.
        </Typography>
      </DialogContent>
      <DialogActions className="px-6 pb-4">
        <Button
          onClick={() => setInfoDialog(false)}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg shadow transition-colors font-semibold"
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
    </Box>
  );
}