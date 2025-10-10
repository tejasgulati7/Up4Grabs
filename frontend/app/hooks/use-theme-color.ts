import { useColorScheme } from '@/hooks/use-color-scheme';
type ColorMap = { [key: string]: string } | undefined;

// Minimal implementation — pulls from a small color map. In the real app, adapt to your theme.
export function useThemeColor(props: { light?: string; dark?: string } = {}, colorName: string) {
  const theme = useColorScheme();

  if (theme === 'dark' && props.dark) return props.dark;
  if (theme === 'light' && props.light) return props.light;

  // Minimal color set — extend or replace with your project's theme constants
  const lightColors: ColorMap = {
    text: '#000',
    background: '#fff',
    card: '#fff',
  };

  const darkColors: ColorMap = {
    text: '#fff',
    background: '#000',
    card: '#14202b',
  };

  return theme === 'dark' ? darkColors?.[colorName] : lightColors?.[colorName];
}

export default useThemeColor;
