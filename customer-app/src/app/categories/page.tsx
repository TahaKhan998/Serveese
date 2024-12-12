

import { Grid, Typography, Card, CardContent, CardMedia, Box, Accordion, AccordionSummary, AccordionDetails, Button } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { categoryItems } from '../data';


const CategoryPage = () => {
  return (
    <Box sx={{ padding: 0 }}>
      {categoryItems.map((category) => (
        <Box key={category.category} sx={{ paddingTop: 1, width: '100%', color: 'white' ,backgroundColor: '#EEA734' }}>
          <Typography
            variant="h4"
            gutterBottom
            sx={{
              paddingLeft: 2,
              textShadow: '1px 1px 0px black, -1px -1px 0px black, 1px -1px 0px black, -1px 1px 0px black',
            }}
          >
            {category.category}
          </Typography>
          {category.subcategories.map((subcategory) => (
            <Accordion key={subcategory.name} sx={{backgroundColor: 'white'}}>
              <AccordionSummary  sx={{width: '100%'}}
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
                    <Button sx={{width: '100%'}} key={item.id}>
                    <Grid item xs={12} sm={6} md={4} key={item.id}>
                      <Card>
                        <Grid container>
                          <Grid item xs={4}>
                            <CardMedia
                              component="img"
                              sx={{width: '120px', height: '72px', borderTopRightRadius: 50, borderBottomRightRadius: 50}}
                              image={item.imgSrc}
                              alt={item.name}
                            />
                          </Grid>
                          <Grid item xs={8}>
                            <CardContent>
                              <Typography variant="h6">{item.name}</Typography>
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
