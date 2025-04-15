"use client";
import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  List,
  Box,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Card,
  CardContent,
  Typography,
  Divider,
  InputAdornment,
  Autocomplete,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { Earning, MenuItem, Reward } from '@/types/common';
import useMenuItems from '@/hooks/menuitem/useMenuItems';
import { useUserAuth } from '@/contexts/UserAuthContext';
import useEarning from '@/hooks/loyalty/earn/useEarning';
import useAddEarning from '@/hooks/loyalty/earn/useAddEarning';
import useReward from '@/hooks/loyalty/reward/useReward';
import useAddReward from '@/hooks/loyalty/reward/useAddReward';
import useDeleteEarning from '@/hooks/loyalty/earn/useDeleteEarning';
import useDeleteReward from '@/hooks/loyalty/reward/useDeleteReward';
import HelpBubble from '@/components/HelpBubble';

export default function LoyaltyProgramManager() {
  const [earnDescription, setEarnDescription] = useState('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [earnPoints, setEarnPoints] = useState('');
  const [earnItem, setEarnItem] = useState<MenuItem | null>(null);
  const [redeemItem, setRedeemItem] = useState<MenuItem | null>(null);
  const [redeemPoints, setRedeemPoints] = useState('');
  const [earnPrograms, setEarnPrograms] = useState<Earning[]>([]);
  const [redeemRewards, setRedeemRewards] = useState<Reward[]>([]);

  const [earningType, setEarningType] = useState<'menu item' | 'min order'>('menu item');
  const [minOrderAmount, setMinOrderAmount] = useState(0);
  const [validUntil, setValidUntil] = useState<Date|null>(new Date());
  const [rewardDescription, setRewardDescription] = useState('');

  const getEarnings = useEarning();
  const addEarning = useAddEarning();
  const deleteEarning = useDeleteEarning();
  const getRewards = useReward();
  const addReward = useAddReward();
  const deleteReward = useDeleteReward();


  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;
  const fetchedMenuItems: MenuItem[] = useMenuItems(restaurantId);

  useEffect(() => {
    if (restaurantId) {
      setMenuItems(fetchedMenuItems);
    }
  }, [restaurantId, fetchedMenuItems]);

  useEffect(() => {
    const fetchEarnings = async () => {
      if (restaurantId) {
        const fetchedEarnings = await getEarnings(restaurantId);
        if (fetchedEarnings)
          setEarnPrograms(fetchedEarnings);
      }
    };
    fetchEarnings();

    const fetchRewards = async () => {
      if (restaurantId) {
        const fetchedRewards = await getRewards(restaurantId);
        if (fetchedRewards)
          setRedeemRewards(fetchedRewards);
      }
    };
    fetchRewards();

  }, [restaurantId]);

  const handleAddEarnProgram = async () => {
    if (earnDescription && earnPoints && restaurantId) {
      const newProgram = {
        type: earningType,
        points: parseInt(earnPoints, 10),
        menuItemName: earningType == 'menu item' && earnItem ? earnItem.name : null,
        minOrderAmount: earningType == 'menu item' ? null : minOrderAmount,
        validUntil: validUntil? validUntil: new Date(),
        description: earnDescription,
      };
      const addedEarning = await addEarning(restaurantId, newProgram);
      if (addedEarning){
        setEarnPrograms([...earnPrograms, addedEarning]);
        setEarnDescription('');
        setEarnPoints('');
        setValidUntil(new Date());
        setEarnItem(null);
        setMinOrderAmount(0);
      }
    }
  };

  const handleRemoveEarnProgram = (id: string) => {
    if (restaurantId) {
      deleteEarning(restaurantId, id)
      setEarnPrograms(earnPrograms.filter((program) => program.id !== id));
    }
  };

  const handleAddRedeemReward = async() => {
    if (redeemItem && redeemPoints && restaurantId) {
      const newReward = {
        menuItemName: redeemItem.name,
        imageUrl: redeemItem.imageURL,
        description: rewardDescription ?? "",
        pointsRequired: parseInt(redeemPoints, 10),
      };
      const addedReward = await addReward(restaurantId, newReward)
      if (addedReward){
        setRedeemRewards([...redeemRewards, addedReward]);
        setRedeemItem(null);
        setRedeemPoints('');
        setRewardDescription('');
      }
    }
  };

  const handleRemoveRedeemReward = (id: string) => {
    if (restaurantId){
      deleteReward(restaurantId, id);
      setRedeemRewards(redeemRewards.filter((reward) => reward.id !== id));
    }
    
  };

  return (
    <Box className="p-4 pt-20">
      <Box className="grid md:grid-cols-2 gap-8">
        <Card className="shadow-md">
          <CardContent>
            <Typography variant="h6" className="text-lg font-semibold text-gray-700 mb-4">
              Earn Points
            </Typography>

            <Box className="mb-4">
              <TextField
                label="Description"
                variant="outlined"
                size="small"
                className="mb-4 w-full"
                value={earnDescription}
                onChange={(e) => setEarnDescription(e.target.value)}
              />
              <TextField
                select
                label="Earning Type"
                value={earningType}
                onChange={(e) => setEarningType(e.target.value as 'menu item' | 'min order')}
                SelectProps={{ native: true }}
                variant="outlined"
                size="small"
                className="mb-4 w-full"
              >
                <option value="menu item">Menu Item</option>
                <option value="min order">Minimum Order</option>
              </TextField>

              {earningType === 'menu item' ? (
                <Autocomplete
                  options={menuItems}
                  getOptionLabel={(option) => option.name}
                  value={menuItems.find((item) => item.name === earnItem?.name) || null}
                  onChange={(_, newValue) => setEarnItem(newValue ? newValue : null)}
                  renderInput={(params) => <TextField {...params} label="Select Menu Item" variant="outlined" size="small" />}
                  className="mb-4 w-full"
                />
              ) : (
                <TextField
                  label="Minimum Order Amount"
                  variant="outlined"
                  size="small"
                  type="number"
                  className="mb-4 w-full"
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value ? parseInt(e.target.value) : 0)}
                />
              )}
              <TextField
                label="Points"
                variant="outlined"
                size="small"
                type="number"
                className="mb-4 w-full"
                value={earnPoints}
                onChange={(e) => setEarnPoints(e.target.value)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">pts</InputAdornment>,
                }}
              />

              <TextField
                label="Valid Until"
                type="date"
                variant="outlined"
                size="small"
                className="mb-4 w-full"
                InputProps={{
                  inputProps: { min: new Date().toISOString().split('T')[0] },
                }}
                value={validUntil ? validUntil.toISOString().split('T')[0] : ''}
                onChange={(e) => setValidUntil(e.target.value ? new Date(e.target.value) : null)}
              />

            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              className="mb-4"
              onClick={handleAddEarnProgram}
              disabled={
                !earnDescription ||
                !earnPoints ||
                !validUntil ||
                (earningType === 'menu item' && !earnItem) ||
                (earningType === 'min order' && !minOrderAmount)
              }
            >

                Add Earning Method
              </Button>
            </Box>
            <Divider className="my-4" />
            <Typography variant="subtitle1" className="font-medium mb-2">
              Current Earning Methods:
            </Typography>
            <List>
              {earnPrograms.length === 0 && (
                <ListItem>
                  <ListItemText secondary="No earning methods added yet." />
                </ListItem>
              )}
              {earnPrograms.map((program) => (
                <ListItem key={program.id} className="border-b">
                  <ListItemText primary={program.description} secondary={`${program.points} pts`} />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => handleRemoveEarnProgram(program.id)}
                      className="text-red-500"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent>
            <Typography variant="h6" className="text-lg font-semibold text-gray-700 mb-4">
              Redeem Rewards
            </Typography>
            <Box className="mb-4">
            <TextField
              label="Reward Description"
              variant="outlined"
              size="small"
              className="mb-4 w-full"
              value={rewardDescription}
              onChange={(e) => setRewardDescription(e.target.value)}
            />

              <Autocomplete
                options={menuItems}
                getOptionLabel={(option) => option.name}
                value={menuItems.find((item) => item.name === redeemItem?.name) || null}
                onChange={(_, newValue) => setRedeemItem(newValue ? newValue : null)}
                renderInput={(params) => <TextField {...params} label="Reward Item" variant="outlined" size="small" />}
                className="mb-4 w-full"
              />
              <TextField
                label="Points Required"
                variant="outlined"
                size="small"
                type="number"
                className="mb-4 w-full"
                value={redeemPoints}
                onChange={(e) => setRedeemPoints(e.target.value)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">pts</InputAdornment>,
                }}
              />
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={handleAddRedeemReward}
                disabled={ !redeemItem || !redeemPoints}
              >
                Add Reward
              </Button>
            </Box>
            <Divider className="my-4" />
            <Typography variant="subtitle1" className="font-medium mb-2">
              Available Rewards:
            </Typography>
            <List>
              {redeemRewards.length === 0 && (
                <ListItem>
                  <ListItemText secondary="No rewards added yet." />
                </ListItem>
              )}
              {redeemRewards.map((reward) => (
                <ListItem key={reward.id} className="border-b">
                  <ListItemText primary={reward.menuItemName} secondary={`${reward.pointsRequired} pts`} />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => handleRemoveRedeemReward(reward.id)}
                      className="text-red-500"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Box>
      <HelpBubble message={
        "Welcome to the Loyalty page!\\n" +
        "Here you can manage your customer rewards program.\\n" +
        "Customers earn points by purchasing selected menu items, and they can redeem those points for rewards or free items.\\n" +
        "Use this page to set up earning rules and redemption options to keep your customers coming back!"
      } />
    </Box>
  );
}
