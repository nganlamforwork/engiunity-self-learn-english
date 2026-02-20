"use client";

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileText, Plus, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { CreateAIDialog } from './creation/CreateAIDialog';
import { CreateManualDialog } from './creation/CreateManualDialog';

export const CreateWritingTaskDialog: React.FC = () => {
  const [openAI, setOpenAI] = useState(false);
  const [openManual, setOpenManual] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button startIcon={<Plus size={18} />}>
            Tạo đề riêng
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[180px]">
          <DropdownMenuItem onClick={() => setOpenAI(true)}>
            <Sparkles className="mr-2 h-4 w-4 text-primary" />
            Tạo bằng AI
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenManual(true)}>
            <FileText className="mr-2 h-4 w-4 text-primary" />
            Nhập thủ công
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateAIDialog 
        open={openAI} 
        onOpenChange={setOpenAI} 
      />
      <CreateManualDialog 
        open={openManual} 
        onOpenChange={setOpenManual} 
      />
    </>
  );
};
