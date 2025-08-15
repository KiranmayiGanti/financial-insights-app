import React from 'react';
import { SvgIcon } from '@mui/material';

export function PdfIcon({ ...props }) {
  return (
    <SvgIcon {...props}>
      <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
      <path d="M8,12V14H10V12H8M8,16V18H10V16H8M12,12V18H14V12H12M16,12V14H18V16H16V18H14V12H16Z" />
    </SvgIcon>
  );
}

export default PdfIcon;
