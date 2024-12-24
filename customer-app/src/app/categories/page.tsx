'use client';

import { useState } from 'react';
import { Grid, Typography, Card, CardContent, CardMedia, Box, TextField, Accordion, AccordionSummary, AccordionDetails, Button, Divider } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { categoryItems } from '../data';
import { useRouter } from 'next/navigation';
import { Category } from '@/types/common';
import useCategories from '@/hooks/category/useCategories'
import useMenuItems from '@/hooks/menuitem/useMenuItems';
import useMenuItemCustomizations from '@/hooks/customization/useMenuItemCustomizations';

const CategoryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expanded, setExpanded] = useState<string | false>(false);
  const getCategories = useCategories()
  const [categories, setCategories] = useState<Category[]>([])
  const menuItems = useMenuItems("rest001")
  const menuItemCustomizations = useMenuItemCustomizations("rest001", menuItems)
  const menuItemCategories = useMenuItemCustomizations("rest001", menuItems)

  const router = useRouter();

  const imgCDN: string = "https://res.cloudinary.com/your-cloud-name/image/fetch/q_auto,w_600/";

  const handleAccordionChange = (panel: string) => (event: any, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const filterSubcategories = (subcategory: any) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      subcategory.name.toLowerCase().includes(query) ||
      subcategory.items.some((item: any) => item.name.toLowerCase().includes(query))
    );
  };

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
        {categoryItems.map((category) => (
          <Grid item xs={12} sm={6} md={4} key={category.category}>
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
              <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
                {/* Category background image */}
                <CardMedia
                  component="img"
                  sx={{
                    height: '100%',  // Full height for image
                    width: '100%',   // Full width for image
                    objectFit: 'cover', // Ensures the image covers the area without distortion
                  }}
                  image={imgCDN + category.imgSrc} // Assuming category image URL is stored in the category object
                  alt={category.category}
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
                {category.category}
              </Typography>
            </Card>

            {/* Render subcategories with accordion */}
            {category.subcategories.filter(filterSubcategories).map((subcategory) => (
              <Accordion
                key={subcategory.name}
                expanded={expanded === subcategory.name}
                onChange={handleAccordionChange(subcategory.name)}
                sx={{
                  boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
                  marginTop: 2,
                  backgroundColor: '#f9f9f9',
                  borderRadius: 3,
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls={`${subcategory.name}-content`}
                  id={`${subcategory.name}-header`}
                  sx={{
                    backgroundColor: '#e0e0e0',
                    '&:hover': {
                      backgroundColor: '#bdbdbd',
                    },
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {subcategory.name} ({subcategory.count})
                  </Typography>
                </AccordionSummary>

                <AccordionDetails>
                  <Grid container spacing={2}>
                    {subcategory.items.map((item) => (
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
                              image={imgCDN + item.imgSrc}
                              alt={item.name}
                            />
                            <CardContent sx={{ display: 'flex', justifyContent: 'flex-end', paddingRight: 2 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                                {item.name}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Button>
                      </Grid>
                    ))}
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default CategoryPage;
