/**
 * @dtsports/design-system — public API.
 *
 * Import paths:
 *   import { Button, Card, Table, … } from "@dtsports/design-system";
 *
 * Styles:
 *   import "@dtsports/design-system/styles/globals.css";
 *
 * Tailwind preset:
 *   import preset from "@dtsports/design-system/tailwind-preset";
 *
 * Docs page (mountable):
 *   export { default } from "@dtsports/design-system/showcase";
 *
 * Fonts:
 *   The system expects "Exo 2" to be available. Load it via your app's
 *   font strategy (e.g. next/font/google) in your root layout.
 */

// ── Primitives — forms ─────────────────────────────────────────────────
export { Button, buttonVariants, type ButtonProps } from "./components/button";
export { Input, type InputProps } from "./components/input";
export { Label } from "./components/label";
export { Textarea, type TextareaProps } from "./components/textarea";
export { Checkbox } from "./components/checkbox";
export { RadioGroup, RadioGroupItem } from "./components/radio-group";
export { Switch } from "./components/switch";
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from "./components/select";
export { NumberInput, type NumberInputProps } from "./components/number-input";
export { FormField, type FormFieldProps } from "./components/form-field";

// ── Primitives — display ───────────────────────────────────────────────
export { Badge, badgeVariants, type BadgeProps } from "./components/badge";
export { Chip, type ChipProps } from "./components/chip";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./components/card";
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from "./components/table";
export { Avatar, type AvatarProps } from "./components/avatar";
export { AvatarGroup, type AvatarGroupProps } from "./components/avatar-group";
export { Separator } from "./components/separator";
export { Spec, SpecList, type SpecProps, type SpecListProps } from "./components/spec";
export { Pagination, type PaginationProps } from "./components/pagination";

// ── Primitives — feedback ──────────────────────────────────────────────
export { Alert, type AlertProps } from "./components/alert";
export { Skeleton } from "./components/skeleton";
export { Spinner, type SpinnerProps } from "./components/spinner";
export { Progress } from "./components/progress";

// ── Overlays ───────────────────────────────────────────────────────────
export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from "./components/dialog";
export {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerPortal,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
} from "./components/drawer";
export {
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverContent,
} from "./components/popover";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuRadioGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "./components/dropdown-menu";
export {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "./components/tooltip";

// ── Disclosure / navigation ─────────────────────────────────────────────
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./components/accordion";
export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "./components/tabs";
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  type BreadcrumbLinkProps,
} from "./components/breadcrumb";

// ── Layout / shell ─────────────────────────────────────────────────────
export { AppShell, AppMain } from "./components/app-shell";
export {
  Sidebar,
  SidebarHeader,
  SidebarBody,
  SidebarFooter,
  SidebarSection,
  SidebarItem,
  type SidebarSectionProps,
  type SidebarItemProps,
} from "./components/sidebar";
export { TopBar } from "./components/top-bar";
export { Container, type ContainerProps } from "./components/container";
export { Stack, type StackProps } from "./components/stack";
export { AspectRatio } from "./components/aspect-ratio";
export { ScrollArea, ScrollBar } from "./components/scroll-area";

// ── Brand-specific primitives ──────────────────────────────────────────
export { LivePill } from "./components/live-pill";
export { StatusPill, type GameStatus } from "./components/status-pill";
export { MetricTile, type MetricTileProps } from "./components/metric-tile";
export { CapacityBar, type CapacityBarProps } from "./components/capacity-bar";
export {
  EmptyState,
  type EmptyStateProps,
} from "./components/empty-state";

// ── UX patterns (codified principles) ──────────────────────────────────
export { Timestamp, type TimestampProps } from "./components/timestamp";
export {
  MoneyBreakdown,
  type MoneyBreakdownProps,
  type MoneyLine,
} from "./components/money-breakdown";
export {
  ThreeState,
  type ListState,
  type ThreeStateProps,
} from "./components/three-state";
export {
  ConfirmAction,
  type ConfirmActionProps,
} from "./components/confirm-action";

// ── Theming ────────────────────────────────────────────────────────────
export { ThemeProvider, useTheme } from "./components/theme-provider";
export { ThemeToggle } from "./components/theme-toggle";

// ── Utilities ──────────────────────────────────────────────────────────
export { cn } from "./lib/utils";
