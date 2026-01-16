'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sun, Moon, Droplets, Gem } from 'lucide-react';
import { useFirestore, useUser, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

const themes = [
  { name: 'Light', class: 'light', icon: Sun },
  { name: 'Dark', class: 'dark', icon: Moon },
  { name: 'Blue', class: 'blue', icon: Droplets },
  { name: 'Gold', class: 'gold', icon: Gem },
];

interface ThemeSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ThemeSelectionDialog({ open, onOpenChange }: ThemeSelectionDialogProps) {
  const { user } = useUser();
  const firestore = useFirestore();

  const applyTheme = (theme: string) => {
    // From theme-switcher
    document.documentElement.classList.remove('dark', 'blue', 'gold');
    if (theme !== 'light') {
      document.documentElement.classList.add(theme);
    }
    localStorage.setItem('theme', theme);
  };

  const handleThemeSelect = (themeClass: string) => {
    if (!user || !firestore) return;

    applyTheme(themeClass);

    const userProfileRef = doc(firestore, 'users', user.uid, 'userProfile', user.uid);
    updateDocumentNonBlocking(userProfileRef, { theme: themeClass });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Choose Your Theme</DialogTitle>
          <DialogDescription>
            Personalize your portal by selecting a theme. You can change this later.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
          {themes.map((theme) => (
            <Button
              key={theme.name}
              variant="outline"
              className="h-24 flex-col gap-2"
              onClick={() => handleThemeSelect(theme.class)}
            >
              <theme.icon className="h-6 w-6" />
              <span>{theme.name}</span>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
    