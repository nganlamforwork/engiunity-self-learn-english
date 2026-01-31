"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "@/components/ui/avatar";

import { useEffect, useState, useMemo } from "react";
import { 
  useAdminUsers, 
  useCreateUser, 
  useUpdateUser, 
  useDeleteUser,
  useAdminUser
} from "@/hooks/features/use-admin-users";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { 
  MoreHorizontal, 
  Trash2, 
  Mail, 
  Calendar as CalendarIcon, 
  Shield, 
  Activity, 
  Search, 
  Plus, 
  RotateCcw,
  CheckCircle2,
  XCircle,
  Filter,
  Eye,
  Settings,
  RefreshCw
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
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
import { cn } from "@/lib/utils";
import { CopyButton } from "@/components/copy-button";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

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

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");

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

  const handleResetFilters = () => {
    setSearchQuery("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    setDateFilter("");
  };

  const filteredUsers = useMemo(() => {
    const users = usersData.data || [];
    if (!Array.isArray(users)) return [];
    
    return users.filter((user: any) => {
      const matchesSearch = 
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
      const userStatus = user.deletedAt ? "DELETED" : "ACTIVE";
      const matchesStatus = statusFilter === "ALL" || userStatus === statusFilter;
      const matchesDate = !dateFilter || (user.createdAt && user.createdAt.includes(dateFilter));

      return matchesSearch && matchesRole && matchesStatus && matchesDate;
    });
  }, [usersData.data, searchQuery, roleFilter, statusFilter, dateFilter]);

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
            startIcon={<RefreshCw className={`h-4 w-4 ${isUsersLoading ? "animate-spin" : ""}`} />}
          >
            Làm mới
          </Button>
          <Button 
            startIcon={<Plus className="h-4 w-4" />}
            className="bg-primary hover:bg-primary/90 shadow-sm shadow-primary/20"
            onClick={openCreateDialog}
          >
            Thêm người dùng
          </Button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-card border rounded-xl shadow-sm overflow-hidden transition-all duration-300">
        <div className="flex items-center gap-2 px-5 py-4 border-b bg-muted/20">
          <Filter className="h-4 w-4 text-primary" />
          <h3 className="font-bold text-sm tracking-tight">Bộ lọc tìm kiếm</h3>
        </div>
        
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative lg:col-span-2 space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground ml-1">Tìm kiếm</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Tìm theo tên hoặc email..." 
                  className="pl-9 bg-muted/30 focus-visible:bg-background transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground ml-1">Vai trò</Label>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="bg-muted/30">
                  <SelectValue placeholder="Vai trò" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả vai trò</SelectItem>
                  <SelectItem value="SUPERADMIN">Super Admin</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="USER">User</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground ml-1">Trạng thái</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-muted/30">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                  <SelectItem value="ACTIVE">Hoạt động</SelectItem>
                  <SelectItem value="DELETED">Đã xóa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground ml-1">Ngày tham gia</Label>
              <Input 
                type="date" 
                className="bg-muted/30"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end items-center gap-3 pt-2">
            <Button 
              onClick={handleResetFilters} 
              variant="outline" 
              size="sm"
              startIcon={<RotateCcw className="h-3.5 w-3.5" />}
              className="text-muted-foreground hover:text-foreground transition-all"
            >
              Đặt lại
            </Button>
            <Button 
              size="sm"
              startIcon={<Search className="h-3.5 w-3.5" />}
              className="bg-primary/90 hover:bg-primary transition-all px-6"
            >
              Tìm kiếm
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-bold py-4">ID</TableHead>
              <TableHead className="font-bold">Tên người dùng</TableHead>
              <TableHead className="font-bold">Email</TableHead>
              <TableHead className="font-bold text-center">Vai trò</TableHead>
              <TableHead className="font-bold">Ngày tham gia</TableHead>
              <TableHead className="font-bold">Trạng thái</TableHead>
              <TableHead className="text-right font-bold pr-6">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isUsersLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-40 text-center">
                  <div className="flex flex-col justify-center items-center gap-3">
                    <Activity className="h-8 w-8 animate-spin text-primary opacity-50" />
                    <span className="text-muted-foreground font-medium">Đang tải dữ liệu...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Search className="h-10 w-10 opacity-20" />
                    <span>Không tìm thấy người dùng nào phù hợp.</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-muted/30 transition-colors group">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">#{user.id}</span>
                      <CopyButton text={user.id.toString()} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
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
                        "rounded-md px-2 py-0.5 font-bold text-[10px] uppercase tracking-wider transition-colors",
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
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 gap-1 rounded-md">
                        <CheckCircle2 className="h-3 w-3" />
                        Hoạt động
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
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
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              {dialogMode === "edit" && (
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={form.watch("profile.avatarUrl") || ""} />
                    <AvatarFallback className="text-lg bg-primary/10 text-primary">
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

              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Hủy bỏ</Button>
                <Button type="submit" isLoading={createUserMutation.isPending || updateUserMutation.isPending}>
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
