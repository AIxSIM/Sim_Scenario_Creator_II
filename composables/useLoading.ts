const isLoading = useState<boolean>("isLoading", () => false);
const loadingMessage = useState<string>("loadingMessage", () => "");

const mouseLoading = useState<{
  active: boolean;
  x: number;
  y: number;
  message: string;
}>("mouseLoading", () => ({
  active: false,
  x: 0,
  y: 0,
  message: "",
}));

export const useLoading = () => {
  return {
    isLoading,
    loadingMessage,
    mouseLoading,
  };
};
