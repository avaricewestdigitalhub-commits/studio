'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Palette, Sun, Moon, Droplets, Gem } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const themes = [
  { name: 'Light', class: 'light', icon: Sun },
  { name: 'Dark', class: 'dark', icon: Moon },
  { name: 'Blue', class: 'blue', icon: Droplets },
  { name: 'Gold', class: 'gold', icon: Gem },
];

export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (theme: string) => {
    themes.forEach(t => {
      if (t.class !== 'light') {
        document.documentElement.classList.remove(t.class);
      }
    });

    if (theme !== 'light') {
      document.documentElement.classList.add(theme);
    }
  };

  const setTheme = (theme: string) => {
    localStorage.setItem('theme', theme);
    applyTheme(theme);
  };

  if (!mounted) {
    return <Button variant="ghost" size="icon" disabled><Palette className="h-5 w-5" /></Button>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Palette className="h-5 w-5" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((theme) => (
          <DropdownMenuItem key={theme.name} onClick={() => setTheme(theme.class)}>
            <theme.icon className="mr-2 h-4 w-4" />
            <span>{theme.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
