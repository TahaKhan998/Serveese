'use client';

import { useEffect, useState } from 'react';
import { Grid, Typography, Card, CardContent, CardMedia, Box, TextField, Accordion, AccordionSummary, AccordionDetails, Button, Divider } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useRouter } from 'next/navigation';
import { Category, MenuItem } from '@/types/common';
import useCategories from '@/hooks/category/useCategories'
import useMenuItems from '@/hooks/menuitem/useMenuItems';
import { useTableSession } from '@/contexts/TableSessionContext';
import ItemRating from '@/components/ItemRating';

const CategoryPage = () => {
  const getAllCategories = useCategories()
  const [categories, setCategories] = useState<Category[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [restId, setRestId] = useState("")
  const { restaurantId } = useTableSession();
  const getMenuItems = useMenuItems();

  const router = useRouter();

  useEffect(() => {
    if (restaurantId)
      setRestId(restaurantId);
  }, [restaurantId])

  useEffect(() => {
      const fetchMenuItems = async () => {
        if(restId) {
          const menuitems = await getMenuItems(restId);
          if (menuitems)
            setMenuItems(menuitems);
        }
      }
      const fetchCategoryItems = async () => {
        if(restId) {
          const categoryitems = await getAllCategories(restId);
          if (categoryitems)
            setCategories(categoryitems);
        }
      }
      fetchMenuItems();
      fetchCategoryItems();
  }, [restId])

  return (
    <Box sx={{ padding: 0 }}>
      {/* Search Bar 
      <Box sx={{ padding: 2, textAlign: 'center' }}>
        <TextField
          label="Search here"
          variant="outlined"
          fullWidth
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </Box>*/}

      {/* Render categories with background images and centered names */}
      <Grid container spacing={2} sx={{ padding: 2 }}>
        {categories.map((category) => (
          <Grid item xs={12} sm={6} md={4} key={category.name}>
            <Card
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                backgroundColor: 'transparent',  // Remove background color
                boxShadow: 'none', // Remove shadow/elevation
                height: 200,
              }}
            >
              {/* Category background image wrapper */}
              <Box sx={{ position: 'relative', width: '100%', height: '100%' }} onClick={() => router.push(`/categories/${category.id}`)}>
                {/* Category background image */}
                <CardMedia
                  component="img"
                  sx={{
                    height: '100%',  // Full height for image
                    width: '100%',   // Full width for image
                    objectFit: 'cover', // Ensures the image covers the area without distortion
                  }}
                  image={category.imageURL} // Assuming category image URL is stored in the category object
                  alt={category.name}
                />

                {/* Dark overlay */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent dark overlay
                    zIndex: 1,
                  }}
                />
              </Box>

              {/* Category Name */}
              <Typography
                variant="h5"
                sx={{
                  position: 'absolute',
                  color: 'white',
                  fontWeight: 'bold',
                  textAlign: 'center',
                  zIndex: 2, // Ensure the text is on top of the overlay
                }}
              >
                {category.name}
              </Typography>
            </Card>
                  <Grid container spacing={2}>
                    {menuItems
                    .filter(item => item.categoryId === category.id)
                    .map((item) => (
                      <Grid item xs={12} sm={6} md={4} key={item.id}>
                        <Button
                          sx={{
                            width: '100%',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            '&:hover': {
                              boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                            },
                          }}
                          onClick={() => router.push(`/menuItems/${item.id}`)}
                        >
                          <Card sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            justifyContent: 'space-between', // Ensures space between image and text
                            alignItems: 'center', // Centers content vertically
                            boxShadow: 'none',
                            width: '100%',
                          }}>
                            <CardMedia
                              component="img"
                              sx={{
                                width: 120,
                                height: 72,
                                borderTopRightRadius: 50,
                                borderBottomRightRadius: 50,
                                objectFit: 'cover',
                              }}
                              image={item.imageURL}
                              alt={item.name}
                            />
                            <CardContent sx={{ display: 'flex', justifyContent: 'flex-end', paddingRight: 2 }}>
                              <Box sx={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                                  {item.name}
                                </Typography>
                                <Box sx={{ display: 'flex', flexDirection: "row", alignItems: 'center', gap: 1.5 }}>
                                <ItemRating location="menu" itemId={item.id} />
                                <Typography variant="subtitle2" sx={{ color: "#EEA734", fontWeight: 'bold' }}>
                                  ${item.price}
                                </Typography>
                                </Box>
                              </Box>
                            </CardContent>
                          </Card>
                        </Button>
                      </Grid>
                    ))}
                  </Grid>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default CategoryPage;
