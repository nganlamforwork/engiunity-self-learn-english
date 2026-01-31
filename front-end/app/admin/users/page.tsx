"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "@/components/ui/avatar";

import { useEffect, useState, useMemo } from "react";
import { useUser } from "@/hooks/use-user";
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

const profileSchema = z.object({
  name: z.string().min(2, "Tên hiển thị phải có ít nhất 2 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  phoneNumber: z.string().optional(),
  addresses: z.string().optional(),
  bio: z.string().max(500, "Giới thiệu tối đa 500 ký tự").optional(),
  dateOfBirth: z.string().optional(),
  avatarUrl: z.string().url("URL avatar không hợp lệ").optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function UserManagementPage() {
  const { listUsers, deleteUser, updateProfile, getProfile, isLoading } = useUser();
  const [users, setUsers] = useState<any[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");

  // Dialog States
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);

  // Zod Form Info
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      addresses: "",
      bio: "",
      dateOfBirth: "",
      avatarUrl: "",
    },
  });

  const fetchUsers = async () => {
    try {
      const data = await listUsers();
      setUsers(data);
    } catch (error) {
      // Error handled in hook
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleResetFilters = () => {
    setSearchQuery("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    setDateFilter("");
  };

  const filteredUsers = useMemo(() => {
    if (!Array.isArray(users)) return [];
    
    return users.filter((user) => {
      const matchesSearch = 
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
      const userStatus = user.deletedAt ? "DELETED" : "ACTIVE";
      const matchesStatus = statusFilter === "ALL" || userStatus === statusFilter;
      const matchesDate = !dateFilter || (user.createdAt && user.createdAt.includes(dateFilter));

      return matchesSearch && matchesRole && matchesStatus && matchesDate;
    });
  }, [users, searchQuery, roleFilter, statusFilter, dateFilter]);

  const handleDelete = async (id: number) => {
    setIsDeleting(true);
    try {
      await deleteUser(id);
      fetchUsers();
    } catch (error) {
      // Error handled in hook
    } finally {
      setIsDeleting(false);
    }
  };

  const openEditDialog = async (user: any) => {
    setSelectedUser(user);
    setIsEditOpen(true);
    
    // Reset form with basic info while fetching details
    form.reset({
      name: user.name || "",
      email: user.email || "",
      phoneNumber: "",
      addresses: "",
      dateOfBirth: "",
      avatarUrl: "",
      bio: "",
    });

    try {
      // Fetch full profile details to ensure we have the latest data
      const profileData = await getProfile(user.id);
      
      if (profileData) {
        form.reset({
          name: user.name || "",
          email: user.email || "",
          bio: profileData.bio || "",
          phoneNumber: profileData.phoneNumber || "",
          addresses: profileData.addresses || "",
          dateOfBirth: profileData.dateOfBirth || "",
          avatarUrl: profileData.avatarUrl || ""
        });
      }
    } catch (error) {
      // Error handled in hook, but we keep the dialog open with basic info
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    if (!selectedUser) return;
    setIsUpdating(true);
    try {
      await updateProfile(selectedUser.id, {
        name: values.name,
        profile: {
          bio: values.bio,
          phoneNumber: values.phoneNumber,
          dateOfBirth: values.dateOfBirth,
          addresses: values.addresses,
          avatarUrl: values.avatarUrl
        }
      });
      setIsEditOpen(false);
      fetchUsers();
    } catch (error) {
      // Error handled in useUser hook
    } finally {
      setIsUpdating(false);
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
            onClick={fetchUsers}
            isLoading={isLoading}
            startIcon={<RefreshCw className="h-4 w-4" />}
          >
            Làm mới
          </Button>
          <Button 
            startIcon={<Plus className="h-4 w-4" />}
            className="bg-primary hover:bg-primary/90 shadow-sm shadow-primary/20"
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
            {isLoading ? (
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
                        user.role === "ADMIN" 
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
                          <Eye className="mr-2 h-4 w-4" />
                          Xem hồ sơ
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="cursor-pointer"
                          onClick={() => setIsRoleOpen(true)}
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          Đổi vai trò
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
                                  isLoading={isDeleting}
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

      {/* Edit User Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Hồ sơ người dùng</DialogTitle>
            <DialogDescription>
              Xem và chỉnh sửa thông tin chi tiết của người dùng.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={form.watch("avatarUrl") || ""} />
                  <AvatarFallback className="text-lg bg-primary/10 text-primary">
                    {form.getValues("name")?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <FormField
                  control={form.control}
                  name="avatarUrl"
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
                        <Input placeholder="email@example.com" disabled className="bg-muted" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phoneNumber"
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
                  name="dateOfBirth"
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
                name="addresses"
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
                name="bio"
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
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Đóng</Button>
                <Button type="submit" isLoading={isUpdating}>Lưu thay đổi</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Change Role Dialog */}
      <Dialog open={isRoleOpen} onOpenChange={setIsRoleOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Thay đổi vai trò</DialogTitle>
            <DialogDescription>
              Tính năng này đang được phát triển.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 flex flex-col items-center justify-center text-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Settings className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-lg">Sắp ra mắt!</h3>
            <p className="text-muted-foreground max-w-[300px] mt-2 border border-dashed border-muted-foreground/30 p-2 rounded-lg bg-muted/20">
              Chức năng phân quyền và thay đổi vai trò người dùng sẽ sớm có mặt trong bản cập nhật tới.
            </p>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsRoleOpen(false)}>Đã hiểu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
