"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "@/components/ui/avatar";

import { CopyButton } from "@/components/copy-button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  useAdminUser,
  useAdminUsers,
  useCreateUser,
  useDeleteUser,
  useUpdateUser
} from "@/hooks/features/use-admin-users";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  Activity,
  Calendar as CalendarIcon,
  CheckCircle2,
  Filter,
  Mail,
  MoreHorizontal,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Shield,
  Trash2,
  X,
  XCircle
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const userSchema = z.object({
  name: z.string().min(2, "Tên hiển thị phải có ít nhất 2 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải ít nhất 6 ký tự").optional(),
  role: z.enum(["USER", "ADMIN", "SUPERADMIN"]),
  profile: z.object({
    bio: z.string().max(500, "Giới thiệu tối đa 500 ký tự").optional(),
    phoneNumber: z.string().optional(),
    dateOfBirth: z.string().optional(),
    addresses: z.string().optional(),
    avatarUrl: z.string().url("URL avatar không hợp lệ").optional().or(z.literal("")),
  }).optional(),
});

type UserFormValues = z.infer<typeof userSchema>;


export default function UserManagementPage() {
  const { data: usersData, isLoading: isUsersLoading, refetch: refetchUsers } = useAdminUsers();
  
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();
  
  // Dialog States
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");

  // Fetch full details for selected user
  const { data: fullUserDetail } = useAdminUser(selectedUser?.id || 0);

  // Filter: local (form) vs applied (used for filtering)
  const [localSearch, setLocalSearch] = useState("");
  const [localRole, setLocalRole] = useState("ALL");
  const [localStatus, setLocalStatus] = useState("ALL");
  const [localDate, setLocalDate] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedRole, setAppliedRole] = useState("ALL");
  const [appliedStatus, setAppliedStatus] = useState("ALL");
  const [appliedDate, setAppliedDate] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Zod Form Info
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "USER",
      profile: {
        bio: "",
        phoneNumber: "",
        dateOfBirth: "",
        addresses: "",
        avatarUrl: "",
      }
    },
  });

  // Effect to update form when full user details are loaded
  useEffect(() => {
    if (dialogMode === "edit" && fullUserDetail && isDialogOpen) {
      form.reset({
        name: fullUserDetail.name || "",
        email: fullUserDetail.email || "",
        role: fullUserDetail.role || "USER",
        profile: {
          bio: fullUserDetail.profile?.bio || "",
          phoneNumber: fullUserDetail.profile?.phoneNumber || "",
          dateOfBirth: fullUserDetail.profile?.dateOfBirth || "",
          addresses: fullUserDetail.profile?.addresses || "",
          avatarUrl: fullUserDetail.profile?.avatarUrl || "",
        }
      });
    }
  }, [fullUserDetail, dialogMode, isDialogOpen, form]);

  const handleSearchFilters = () => {
    setAppliedSearch(localSearch);
    setAppliedRole(localRole);
    setAppliedStatus(localStatus);
    setAppliedDate(localDate);
  };

  const handleClearFilters = () => {
    setLocalSearch("");
    setLocalRole("ALL");
    setLocalStatus("ALL");
    setLocalDate("");
    setAppliedSearch("");
    setAppliedRole("ALL");
    setAppliedStatus("ALL");
    setAppliedDate("");
  };

  const handleFilterKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearchFilters();
  };

  const hasSearchActive =
    localSearch !== appliedSearch ||
    localRole !== appliedRole ||
    localStatus !== appliedStatus ||
    localDate !== appliedDate;
  const hasClearActive =
    appliedSearch !== "" ||
    appliedRole !== "ALL" ||
    appliedStatus !== "ALL" ||
    appliedDate !== "";
  const activeAdvancedCount = localDate ? 1 : 0;

  const filteredUsers = useMemo(() => {
    const users = usersData?.data ?? [];
    if (!Array.isArray(users)) return [];

    return users.filter((user: any) => {
      const matchesSearch =
        !appliedSearch ||
        user.name?.toLowerCase().includes(appliedSearch.toLowerCase()) ||
        user.email?.toLowerCase().includes(appliedSearch.toLowerCase());

      const matchesRole = appliedRole === "ALL" || user.role === appliedRole;
      const userStatus = user.deletedAt ? "DELETED" : "ACTIVE";
      const matchesStatus = appliedStatus === "ALL" || userStatus === appliedStatus;
      const matchesDate =
        !appliedDate || (user.createdAt && user.createdAt.includes(appliedDate));

      return matchesSearch && matchesRole && matchesStatus && matchesDate;
    });
  }, [usersData, appliedSearch, appliedRole, appliedStatus, appliedDate]);

  const handleDelete = async (id: number) => {
    try {
      await deleteUserMutation.mutateAsync(id);
    } catch (error) {
      // Error handled in hook
    }
  };

  const openCreateDialog = () => {
    setSelectedUser(null);
    setDialogMode("create");
    form.reset({
      name: "",
      email: "",
      password: "",
      role: "USER",
      profile: {
        bio: "",
        phoneNumber: "",
        dateOfBirth: "",
        addresses: "",
        avatarUrl: "",
      }
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (user: any) => {
    setSelectedUser(user);
    setDialogMode("edit");
    
    // Initial basic info
    form.reset({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "USER",
      profile: {
        bio: user.profile?.bio || "",
        phoneNumber: user.profile?.phoneNumber || "",
        dateOfBirth: user.profile?.dateOfBirth || "",
        addresses: user.profile?.addresses || "",
        avatarUrl: user.profile?.avatarUrl || "",
      }
    });
    setIsDialogOpen(true);
    // Full details will be fetched by useAdminUser hook and updated via useEffect
  };

  const onSubmit = async (values: UserFormValues) => {
    try {
      if (dialogMode === "create") {
         await createUserMutation.mutateAsync({
           name: values.name,
           email: values.email,
           password: values.password,
           role: values.role as any
         });
      } else if (selectedUser) {
        await updateUserMutation.mutateAsync({
          id: selectedUser.id,
          data: {
            name: values.name,
            email: values.email,
            role: values.role as any,
            profile: values.profile
          }
        });
      }
      setIsDialogOpen(false);
    } catch (error) {
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            Quản lý người dùng
          </h2>
          <p className="text-muted-foreground mt-1">
            Theo dõi, phân quyền và quản lý trạng thái thành viên hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => refetchUsers()}
            isLoading={isUsersLoading}
            startIcon={<RefreshCw size={16} className={cn(isUsersLoading && "animate-spin")} />}
            className="h-10"
          >
            Làm mới
          </Button>
          <Button
            startIcon={<Plus size={16} />}
            className="h-10 bg-primary hover:bg-primary/90 shadow-sm shadow-primary/20"
            onClick={openCreateDialog}
          >
            Thêm người dùng
          </Button>
        </div>
      </div>

      {/* Filter Section - match SimulationSessionFilters */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <Input
            placeholder="Tìm theo tên hoặc email..."
            startIcon={<Search size={18} />}
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyDown={handleFilterKeyDown}
            className="flex-1 w-full h-10"
          />

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Select value={localRole} onValueChange={setLocalRole}>
              <SelectTrigger className="w-full sm:w-[150px] h-10">
                <SelectValue placeholder="Vai trò" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả vai trò</SelectItem>
                <SelectItem value="SUPERADMIN">Super Admin</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="USER">User</SelectItem>
              </SelectContent>
            </Select>

            <Select value={localStatus} onValueChange={setLocalStatus}>
              <SelectTrigger className="w-full sm:w-[160px] h-10">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                <SelectItem value="ACTIVE">Hoạt động</SelectItem>
                <SelectItem value="DELETED">Đã xóa</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant={showAdvanced ? "secondary" : "outline"}
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={cn(
                "h-10 gap-2 rounded-lg transition-all",
                showAdvanced && "bg-secondary text-secondary-foreground"
              )}
            >
              <Filter size={16} />
              <span className="hidden sm:inline">Bộ lọc</span>
              {activeAdvancedCount > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 px-1.5 h-5 min-w-5 flex items-center justify-center rounded-full text-xs"
                >
                  {activeAdvancedCount}
                </Badge>
              )}
            </Button>

            <div className="flex items-center gap-2">
              <AnimatePresence>
                {hasSearchActive && (
                  <motion.div
                    key="search-btn"
                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8, x: 20 }}
                  >
                    <Button
                      variant="success"
                      size="icon"
                      mode="subtle"
                      onClick={handleSearchFilters}
                      title="Gửi bộ lọc"
                      className="h-10 w-10 shrink-0 shadow-sm"
                    >
                      <Search size={18} />
                    </Button>
                  </motion.div>
                )}

                {hasClearActive && (
                  <motion.div
                    key="clear-btn"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <Button
                      variant="destructive"
                      mode="subtle"
                      size="icon"
                      onClick={handleClearFilters}
                      title="Xóa tất cả bộ lọc"
                      className="h-10 w-10 shrink-0"
                    >
                      <X size={18} />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-secondary/20 border border-border/50">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground ml-1">
                    Ngày tham gia
                  </label>
                  <Input
                    type="date"
                    value={localDate}
                    onChange={(e) => setLocalDate(e.target.value)}
                    className="h-10 bg-background"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="rounded-xl border border-border overflow-hidden shadow-sm bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/50 hover:bg-secondary/50">
              <TableHead className="font-bold py-4">ID</TableHead>
              <TableHead className="font-bold">Tên người dùng</TableHead>
              <TableHead className="font-bold">Email</TableHead>
              <TableHead className="font-bold text-center">Vai trò</TableHead>
              <TableHead className="font-bold text-center">Đăng nhập</TableHead>
              <TableHead className="font-bold">Ngày tham gia</TableHead>
              <TableHead className="font-bold text-center">Trạng thái</TableHead>
              <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isUsersLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-40 text-center">
                  <div className="flex flex-col justify-center items-center gap-3">
                    <Activity className="h-8 w-8 animate-spin text-primary opacity-50" />
                    <span className="text-muted-foreground font-medium">Đang tải dữ liệu...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Search className="h-10 w-10 opacity-20" />
                    <span>Không tìm thấy người dùng nào phù hợp.</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id} className="transition-colors group">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">#{user.id}</span>
                      <CopyButton text={user.id.toString()} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 shrink-0">
                        <AvatarImage src={user.profile?.avatarUrl} alt={user.name} />
                        <AvatarFallback className="bg-primary-subtle text-primary text-sm font-bold">
                          {user.name?.charAt(0)?.toUpperCase() ?? "?"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {user.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" />
                      <span className="text-sm">{user.email}</span>
                      <CopyButton text={user.email} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "rounded-md px-2 py-0.5 font-bold text-xs uppercase tracking-wider transition-colors",
                        user.role === "SUPERADMIN"
                          ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-500"
                          : user.role === "ADMIN" 
                            ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-500" 
                            : "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400"
                      )}
                    >
                      <Shield className="mr-1 h-3 w-3" />
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {user.provider === "GOOGLE" ? (
                      <Badge
                        variant="outline"
                        className="gap-1.5 rounded-md px-2 py-0.5 font-medium text-xs border-border bg-muted/50"
                      >
                        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Google
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="gap-1 rounded-md px-2 py-0.5 font-medium text-xs border-border bg-muted/50 text-muted-foreground"
                      >
                        <Mail className="h-3 w-3 shrink-0" />
                        Email
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CalendarIcon className="h-3.5 w-3.5" />
                      <span>
                        {user.createdAt
                          ? format(new Date(user.createdAt), "dd/MM/yyyy")
                          : "---"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.deletedAt ? (
                      <Badge variant="outline" className="bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 gap-1 rounded-md">
                        <XCircle className="h-3 w-3" />
                        Đã xóa
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-success/10 text-success border-success/20 dark:bg-success/20 dark:text-success/40 dark:border-success/30 gap-1 rounded-md">
                        <CheckCircle2 className="h-3 w-3" />
                        Hoạt động
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[180px]">
                        <DropdownMenuLabel>Quản lý</DropdownMenuLabel>
                         <DropdownMenuItem 
                          className="cursor-pointer"
                          onClick={() => openEditDialog(user)}
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          Quản lý & Vai trò
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem 
                              className="text-red-600 focus:text-red-600 dark:text-red-400 dark:focus:text-red-400 cursor-pointer"
                              onSelect={(e) => e.preventDefault()}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Xóa người dùng
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Xác nhận xóa người dùng?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Bạn sắp thực hiện xóa tài khoản của <span className="font-bold">{user.name}</span>. 
                                Tài khoản này sẽ chuyển sang trạng thái "Đã xóa" và không thể truy cập hệ thống.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
                              <AlertDialogAction asChild>
                                <Button
                                  onClick={() => handleDelete(user.id)}
                                  variant="destructive"
                                  isLoading={deleteUserMutation.isPending}
                                >
                                  Xác nhận xóa
                                </Button>
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "Thêm người dùng mới" : "Chỉnh sửa người dùng"}
            </DialogTitle>
            <DialogDescription>
              {dialogMode === "create"
                ? "Nhập thông tin cơ bản để tạo tài khoản mới trong hệ thống."
                : "Cập nhật thông tin hồ sơ và vai trò của người dùng."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col flex-1 min-h-0">
              <DialogBody className="flex-1 min-h-0">
                {dialogMode === "edit" && (
                  <div className="flex items-center gap-4 mb-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={form.watch("profile.avatarUrl") || ""} />
                      <AvatarFallback className="text-lg bg-primary-subtle text-primary">
                        {form.getValues("name")?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <FormField
                      control={form.control}
                      name="profile.avatarUrl"
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel>Avatar URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com/avatar.jpg" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tên hiển thị</FormLabel>
                        <FormControl>
                          <Input placeholder="Tên người dùng" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="email@example.com"
                            {...field}
                            disabled={dialogMode === "edit"}
                            className={cn(dialogMode === "edit" && "bg-muted")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {dialogMode === "create" && (
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mật khẩu</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem className={cn(dialogMode === "edit" && "col-span-2")}>
                        <FormLabel>Vai trò hệ thống</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Chọn vai trò" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="USER">User (Người học)</SelectItem>
                            <SelectItem value="ADMIN">Admin (Quản trị viên)</SelectItem>
                            <SelectItem value="SUPERADMIN">Super Admin (Toàn quyền)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {dialogMode === "edit" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="profile.phoneNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Số điện thoại</FormLabel>
                            <FormControl>
                              <Input placeholder="0912..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="profile.dateOfBirth"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ngày sinh</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="profile.addresses"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Địa chỉ</FormLabel>
                          <FormControl>
                            <Input placeholder="Địa chỉ..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="profile.bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Giới thiệu</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Giới thiệu bản thân..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </DialogBody>
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Hủy bỏ
                </Button>
                <Button
                  type="submit"
                  isLoading={createUserMutation.isPending || updateUserMutation.isPending}
                >
                  {dialogMode === "create" ? "Tạo người dùng" : "Lưu thay đổi"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
