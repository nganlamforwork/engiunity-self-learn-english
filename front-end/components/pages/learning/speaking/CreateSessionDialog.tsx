"use client";

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileText, Plus, Sparkles, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { CreateAIDialog } from './creation/CreateAIDialog';
import { CreateCSVDialog } from './creation/CreateCSVDialog';
import { CreateManualDialog } from './creation/CreateManualDialog';

export const CreateSessionDialog: React.FC = () => {
  const [openAI, setOpenAI] = useState(false);
  const [openManual, setOpenManual] = useState(false);
  const [openCSV, setOpenCSV] = useState(false);

  const handleSuccess = () => {
    setOpenAI(false);
    setOpenManual(false);
    setOpenCSV(false);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button startIcon={<Plus size={18} />}>
            Tạo phiên mới
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[200px]">
          <DropdownMenuItem onClick={() => setOpenAI(true)}>
            <Sparkles className="mr-2 h-4 w-4 text-primary" />
            Tạo bằng AI
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenManual(true)}>
            <FileText className="mr-2 h-4 w-4 text-primary" />
            Nhập thủ công
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenCSV(true)}>
            <Upload className="mr-2 h-4 w-4 text-primary" />
            Nhập từ CSV
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateAIDialog 
        open={openAI} 
        onOpenChange={setOpenAI} 
        onSuccess={handleSuccess} 
      />
      <CreateManualDialog 
        open={openManual} 
        onOpenChange={setOpenManual} 
        onSuccess={handleSuccess} 
      />
      <CreateCSVDialog 
        open={openCSV} 
        onOpenChange={setOpenCSV} 
        onSuccess={handleSuccess} 
      />
    </>
  );
};
