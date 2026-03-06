import { Moon, Sun } from 'lucide-react';
import { FC, useEffect, useState } from 'react';

import { Button } from './ui/Button';

export const DarkModeToggle: FC = () => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(
    () => localStorage.getItem('theme') === 'dark'
  );

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      return;
    }

    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }, [isDarkMode]);

  return (
    <Button
      variant="ghost"
      aria-label="Toggle dark mode"
      onClick={() => {
        setIsDarkMode((prev) => !prev);
      }}
    >
      {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
    </Button>
  );
};
