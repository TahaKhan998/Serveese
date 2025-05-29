import React, { useState } from 'react';
import { Skeleton, Box } from '@mui/material';

interface ImageWithSkeletonProps {
  src: string;
  alt: string;
  width: string | number;
  height: string | number;
  borderRadius?: string | number;
  
  [key: string]: any;
}

const ImageWithSkeleton: React.FC<ImageWithSkeletonProps> = ({ src, alt, width, height, borderRadius = '8px', ...rest }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Box sx={{ width, height, position: 'relative', overflow: 'hidden', borderRadius }}>
      {!imageLoaded && (
        <Skeleton variant="rectangular" width="100%" height="100%" sx={{ position: 'absolute', top: 0, left: 0, borderRadius }} />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setImageLoaded(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius,
          display: imageLoaded ? 'block' : 'none', 
        }}
        {...rest}
      />
    </Box>
  );
};

export default ImageWithSkeleton;