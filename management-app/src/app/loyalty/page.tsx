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
import { MenuItem } from '@/types/common';
import useMenuItems from '@/hooks/menuitem/useMenuItems';
import { useUserAuth } from '@/contexts/UserAuthContext';

type EarnProgram = {
  id: string;
  description: string;
  points: number;
};

type RedeemReward = {
  id: string;
  item: string;
  pointsRequired: number;
};

export default function LoyaltyProgramManager() {
  const [earnDescription, setEarnDescription] = useState('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [earnPoints, setEarnPoints] = useState('');
  const [redeemItem, setRedeemItem] = useState<string | null>(null);
  const [redeemPoints, setRedeemPoints] = useState('');
  const [earnPrograms, setEarnPrograms] = useState<EarnProgram[]>([
    { id: '1', description: "Order Chef's Special", points: 20 },
    { id: '2', description: 'Make a purchase over $50', points: 50 },
  ]);
  const [redeemRewards, setRedeemRewards] = useState<RedeemReward[]>([
    { id: '1', item: 'Garlic Bread', pointsRequired: 100 },
    { id: '2', item: 'Tomato Soup', pointsRequired: 50 },
  ]);

  const { authEmployee } = useUserAuth();
  const restaurantId = authEmployee?.restaurantId;
  const fetchedMenuItems: MenuItem[] = useMenuItems(restaurantId);

  useEffect(() => {
    if (restaurantId) {
      setMenuItems(fetchedMenuItems);
      /* const countTomatoSoup = (menuItems: MenuItem[]): number => {
        return menuItems.filter(item => item.name === "Tomato Soup").length;
      };
      
      const tomatoSoupCount = countTomatoSoup(menuItems);
      console.log(`Number of 'Tomato Soup' items:`, tomatoSoupCount); */
    }
  }, [restaurantId, fetchedMenuItems]);

  const handleAddEarnProgram = () => {
    if (earnDescription && earnPoints) {
      const newProgram: EarnProgram = {
        id: Date.now().toString(),
        description: earnDescription,
        points: parseInt(earnPoints, 10),
      };
      setEarnPrograms([...earnPrograms, newProgram]);
      setEarnDescription('');
      setEarnPoints('');
    }
  };

  const handleRemoveEarnProgram = (id: string) => {
    setEarnPrograms(earnPrograms.filter((program) => program.id !== id));
  };

  const handleAddRedeemReward = () => {
    if (redeemItem && redeemPoints) {
      const newReward: RedeemReward = {
        id: Date.now().toString(),
        item: redeemItem,
        pointsRequired: parseInt(redeemPoints, 10),
      };
      setRedeemRewards([...redeemRewards, newReward]);
      setRedeemItem(null);
      setRedeemPoints('');
    }
  };

  const handleRemoveRedeemReward = (id: string) => {
    setRedeemRewards(redeemRewards.filter((reward) => reward.id !== id));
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
                className="mb-2 w-full"
                value={earnDescription}
                onChange={(e) => setEarnDescription(e.target.value)}
              />
              <TextField
                label="Points"
                variant="outlined"
                size="small"
                type="number"
                className="w-full"
                value={earnPoints}
                onChange={(e) => setEarnPoints(e.target.value)}
                InputProps={{
                  endAdornment: <InputAdornment position="end">pts</InputAdornment>,
                }}
              />
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                className="mt-2"
                onClick={handleAddEarnProgram}
                disabled={!earnDescription || !earnPoints}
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
              <Autocomplete
                options={menuItems}
                getOptionLabel={(option) => option.name}
                value={menuItems.find((item) => item.name === redeemItem) || null}
                onChange={(_, newValue) => setRedeemItem(newValue ? newValue.name : null)}
                renderInput={(params) => <TextField {...params} label="Reward Item" variant="outlined" size="small" />}
                className="mb-2 w-full"
              />
              <TextField
                label="Points Required"
                variant="outlined"
                size="small"
                type="number"
                className="w-full"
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
                className="mt-2"
                onClick={handleAddRedeemReward}
                disabled={!redeemItem || !redeemPoints}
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
                  <ListItemText primary={reward.item} secondary={`${reward.pointsRequired} pts`} />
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
    </Box>
  );
}
