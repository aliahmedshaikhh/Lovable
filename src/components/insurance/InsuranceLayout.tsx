import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  UserSearch,
  BarChart3,
  Database,
  FileSearch,
  ShieldCheck,
  User,
  LogOut,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface InsuranceLayoutProps {
  children: ReactNode;
}

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/insurance/dashboard' },
  { icon: UserSearch, label: 'Claims Management', href: '/insurance/claims' },
  { icon: BarChart3, label: 'Analytics', href: '/insurance/analytics' },
  { icon: Database, label: 'Datasets & API', href: '/insurance/datasets' },
  { icon: FileSearch, label: 'Data Requests', href: '/insurance/requests' },
  { icon: ShieldCheck, label: 'Compliance', href: '/insurance/audit-logs' },
];

export default function InsuranceLayout({ children }: InsuranceLayoutProps) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
    : user?.email?.[0].toUpperCase() || 'I';

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-primary px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white rounded-md">
              <Plus className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-lg text-primary-foreground">Hospi</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-primary-foreground/10"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-56 bg-primary transform transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="hidden lg:flex items-center gap-2 p-5 border-b border-primary-foreground/10">
            <div className="p-1.5 bg-white rounded-md">
              <Plus className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl text-primary-foreground">Hospi</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 mt-16 lg:mt-0">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 text-sm',
                        isActive
                          ? 'bg-primary-foreground text-primary'
                          : 'text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground'
                      )}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* User menu */}
          <div className="p-3 border-t border-primary-foreground/10">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-primary-foreground/10 transition-colors">
                  <Avatar className="w-9 h-9">
                    <AvatarFallback className="bg-primary-foreground text-primary text-sm font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-sm text-primary-foreground truncate">
                      {user?.user_metadata?.full_name || 'Insurance User'}
                    </p>
                    <p className="text-xs text-primary-foreground/60 truncate">
                      {user?.email}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                  <Link to="/insurance/settings">
                    <User className="w-4 h-4 mr-2" />
                    Account Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="text-destructive">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="lg:ml-56 pt-16 lg:pt-0 min-h-screen bg-muted/30">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}