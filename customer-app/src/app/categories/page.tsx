// Add this line at the very top
'use client';

import { useState } from 'react';
import { Grid, Typography, Card, CardContent, CardMedia, Box, Accordion, AccordionSummary, AccordionDetails, Button, TextField } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { categoryItems } from '../data';

const CategoryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filterSubcategories = (subcategory : any) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      subcategory.name.toLowerCase().includes(query) || 
      subcategory.items.some((item : any) => item.name.toLowerCase().includes(query))
    );
  };

  return (
    <Box sx={{ padding: 0 }}>
      {/* Search Bar */}
      <Box sx={{ padding: 2, textAlign: 'center' }}>
        <TextField
          label="Search here"
          variant="outlined"
          fullWidth
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </Box>

      {/* Render categories and filtered subcategories */}
      {categoryItems.map((category) => (
        <Box key={category.category} sx={{ paddingTop: 0, textAlign: 'center', width: '100%', color: 'White', backgroundColor: 'white' }}>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              paddingLeft: 2,
              borderBottomRightRadius: 15,
              borderBottomLeftRadius: 15,
              borderTopRightRadius: 0,
              borderTopLeftRadius: 0,
              borderBottom: 10,
              borderRight: 10,
              borderLeft: 10,
              borderTop: 10,
              borderRightColor: '#462B9C',
              borderLeftColor: '#462B9C',
              borderTopColor: '#462B9C',
              borderBottomColor: '#462B9C',
              backgroundColor: '#462B9C'
            }}
          >
            {category.category}
          </Typography>
          
          {category.subcategories.filter(filterSubcategories).map((subcategory) => (
            <Accordion key={subcategory.name} sx={{ backgroundColor: 'white' }}>
              <AccordionSummary
                sx={{ width: '100%' }}
                expandIcon={<ExpandMoreIcon />}
                aria-controls={`${subcategory.name}-content`}
                id={`${subcategory.name}-header`}
              >
                <Typography variant="h6">
                  {subcategory.name} ({subcategory.count})
                </Typography>
              </AccordionSummary>

              <AccordionDetails>
                <Grid container spacing={2}>
                  {subcategory.items.map((item) => (
                    <Button sx={{ width: '100%' }} key={item.id} href={`/menuItems/${item.name}`}>
                      <Grid item xs={12} sm={6} md={4} key={item.id}>
                        <Card>
                          <Grid container sx={{alignItems: 'center'}}>
                            <Grid item xs={4}>
                              <CardMedia
                                component="img"
                                sx={{ width: '120px', height: '72px', borderTopRightRadius: 50, borderBottomRightRadius: 50 }}
                                image={item.imgSrc}
                                alt={item.name}
                              />
                            </Grid>
                            <Grid item xs={8}>
                              <CardContent>
                                <Typography variant="subtitle2">{item.name}</Typography>
                              </CardContent>
                            </Grid>
                          </Grid>
                        </Card>
                      </Grid>
                    </Button>
                  ))}
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      ))}
    </Box>
  );
};

export default CategoryPage;
