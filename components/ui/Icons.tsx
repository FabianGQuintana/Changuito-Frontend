import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Clock,
  Eye,
  Flag,
  Folder,
  Globe,
  Home,
  Info,
  LayoutDashboard,
  List,
  LocateFixed,
  LogOut,
  MapPin,
  MessageSquare,
  Minus,
  Moon,
  MoreHorizontal,
  Navigation,
  Package,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Sun,
  Tag,
  Trash2,
  TrendingDown,
  Trophy,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

// Íconos de lucide-react (fase 3 del rediseño v2): trazo uniforme de 1.75px, heredan el color
// con currentColor. Se reexportan con los nombres de siempre para no tocar cada import.
type IconProps = LucideProps & { size?: number };

function wrap(LucideComponent: LucideIcon) {
  function WrappedIcon({ size = 18, strokeWidth = 1.75, ...props }: IconProps) {
    return <LucideComponent size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
  }
  return WrappedIcon;
}

export const PlusIcon = wrap(Plus);
export const MinusIcon = wrap(Minus);
export const CheckIcon = wrap(Check);
export const CloseIcon = wrap(X);
export const TrashIcon = wrap(Trash2);
export const PencilIcon = wrap(Pencil);
export const ArrowLeftIcon = wrap(ArrowLeft);
export const ArrowRightIcon = wrap(ArrowRight);
export const ChevronDownIcon = wrap(ChevronDown);
export const SearchIcon = wrap(Search);
export const MapPinIcon = wrap(MapPin);
export const ClockIcon = wrap(Clock);
export const FlagIcon = wrap(Flag);
export const StoreIcon = wrap(Store);
export const NavigationIcon = wrap(Navigation);
export const TrophyIcon = wrap(Trophy);
export const GlobeIcon = wrap(Globe);
export const LocateIcon = wrap(LocateFixed);
export const InfoIcon = wrap(Info);
export const SparklesIcon = wrap(Sparkles);
export const BasketIcon = wrap(ShoppingBasket);
export const WalletIcon = wrap(Wallet);
export const TrendDownIcon = wrap(TrendingDown);
export const AlertIcon = wrap(AlertCircle);
export const MessageIcon = wrap(MessageSquare);
export const DashboardIcon = wrap(LayoutDashboard);
export const BoxIcon = wrap(Package);
export const TagIcon = wrap(Tag);
export const MoreIcon = wrap(MoreHorizontal);
export const FolderIcon = wrap(Folder);
export const UsersIcon = wrap(Users);
export const UserIcon = wrap(User);
export const EyeIcon = wrap(Eye);
export const LogoutIcon = wrap(LogOut);
export const ShieldIcon = wrap(ShieldCheck);
export const HomeIcon = wrap(Home);
export const CompareIcon = wrap(BarChart3);
export const ListIcon = wrap(List);
export const PhoneIcon = wrap(Smartphone);
export const MoonIcon = wrap(Moon);
export const SunIcon = wrap(Sun);

/** Estrella de las reseñas: la de Lucide, rellena cuando suma. */
export function StarIcon({ filled = false, size = 16, className }: { filled?: boolean; size?: number; className?: string }) {
  const color = filled ? "var(--color-mostaza)" : "var(--linea-vacio)";
  return <Star size={size} strokeWidth={1.75} aria-hidden="true" className={className} color={color} fill={filled ? color : "none"} />;
}
