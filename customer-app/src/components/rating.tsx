import * as React from 'react';
import { styled } from '@mui/material/styles';
import Rating, { IconContainerProps } from '@mui/material/Rating';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import SentimentDissatisfiedIcon from '@mui/icons-material/SentimentDissatisfied';
import SentimentSatisfiedIcon from '@mui/icons-material/SentimentSatisfied';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAltOutlined';
import SentimentVerySatisfiedIcon from '@mui/icons-material/SentimentVerySatisfied';

// Style the Rating component
const StyledRating = styled(Rating)(({ theme }) => ({
  '& .MuiRating-icon': {
    fontSize: 60, // Increase the base icon size
    transition: 'transform 0.2s ease', // Smooth transition for scaling
  },
  '& .MuiRating-iconFilled ': {
    transform: 'scale(1.3)', // Enlarge the selected icon more (scale factor)
  },
  '& .MuiRating-iconEmpty .MuiSvgIcon-root': {
    color: theme.palette.action.disabled,
  },
}));

const customIcons: {
  [index: string]: {
    icon: React.ReactElement<unknown>;
    label: string;
  };
} = {
  1: {
    icon: <SentimentVeryDissatisfiedIcon fontSize='large' color="error" sx={{marginRight: 2}} />,
    label: 'Very Dissatisfied',
  },
  2: {
    icon: <SentimentDissatisfiedIcon fontSize='large' color="error" sx={{marginRight: 2}} />,
    label: 'Dissatisfied',
  },
  3: {
    icon: <SentimentSatisfiedIcon fontSize='large' color="warning" sx={{marginRight: 2}} />,
    label: 'Neutral',
  },
  4: {
    icon: <SentimentSatisfiedAltIcon fontSize='large' color="success" sx={{marginRight: 2}} />,
    label: 'Satisfied',
  },
  5: {
    icon: <SentimentVerySatisfiedIcon fontSize='large' color="success" sx={{marginRight: 2}} />,
    label: 'Very Satisfied',
  },
};

// Icon container for custom rating icons
function IconContainer(props: IconContainerProps) {
  const { value, ...other } = props;
  return <span {...other}>{customIcons[value].icon}</span>;
}

interface RatingProps {
  value: number | null; // Accept nullable value
  onChange: (event: React.ChangeEvent<{}>, newValue: number | null) => void; // Handle rating change
}

const RatingComponent: React.FC<RatingProps> = ({ value, onChange }) => {
  return (
    <StyledRating
      name="highlight-selected-only"
      value={value} // Bind to state value
      IconContainerComponent={IconContainer}
      getLabelText={(value: number) => customIcons[value].label}
      highlightSelectedOnly
      onChange={onChange} // Capture the rating change
    />
  );
};

export default RatingComponent;
