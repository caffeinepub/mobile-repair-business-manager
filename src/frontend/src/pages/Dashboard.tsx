import { useMemo } from 'react';
import { useGetAllRepairJobs, useGetAllRepairRequests } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Plus, DollarSign, Wrench, Clock, TrendingUp, Inbox, MapPin } from 'lucide-react';
import { RepairStatus } from '../backend';
import { Skeleton } from '../components/ui/skeleton';
import { Badge } from '../components/ui/badge';

interface DashboardProps {
  onNavigate?: (page: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { data: repairJobs, isLoading: isLoadingJobs } = useGetAllRepairJobs();
  const { data: repairRequests, isLoading: isLoadingRequests } = useGetAllRepairRequests();

  const stats = useMemo(() => {
    if (!repairJobs) return { total: 0, pending: 0, inProgress: 0, completed: 0, totalEarnings: 0 };

    const completed = repairJobs.filter(job => job.status === RepairStatus.completed);
    const pending = repairJobs.filter(job => job.status === RepairStatus.pending);
    const inProgress = repairJobs.filter(job => job.status === RepairStatus.inProgress);
    
    const totalEarnings = completed.reduce((sum, job) => sum + Number(job.estimatedCost), 0);

    return {
      total: repairJobs.length,
      pending: pending.length,
      inProgress: inProgress.length,
      completed: completed.length,
      totalEarnings,
    };
  }, [repairJobs]);

  const activeRequests = useMemo(() => {
    if (!repairRequests) return [];
    return repairRequests.filter(req => req.status === 'pending' || req.status === 'inProgress');
  }, [repairRequests]);

  if (isLoadingJobs) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-chart-1 via-chart-2 to-chart-3 p-8 text-white shadow-lg">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-3xl font-bold mb-2">Welcome Back! 👋</h2>
            <p className="text-white/90 mb-4">
              Manage your mobile repair business with ease
            </p>
            <div className="flex gap-3">
              <Button 
                variant="secondary" 
                size="lg"
                className="bg-white text-chart-1 hover:bg-white/90"
              >
                <Plus className="mr-2 h-4 w-4" />
                New Repair
              </Button>
            </div>
          </div>
          <img 
            src="/assets/generated/young-tech-hero.dim_400x300.png" 
            alt="Young Tech Hero" 
            className="w-48 h-36 object-contain rounded-lg"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-chart-1/20 bg-gradient-to-br from-chart-1/5 to-transparent hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Repairs</CardTitle>
            <Wrench className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-1">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              All time repairs
            </p>
          </CardContent>
        </Card>

        <Card className="border-chart-2/20 bg-gradient-to-br from-chart-2/5 to-transparent hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Jobs</CardTitle>
            <Clock className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-2">{stats.pending}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Waiting to start
            </p>
          </CardContent>
        </Card>

        <Card className="border-chart-3/20 bg-gradient-to-br from-chart-3/5 to-transparent hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-3">{stats.inProgress}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Currently working on
            </p>
          </CardContent>
        </Card>

        <Card className="border-chart-4/20 bg-gradient-to-br from-chart-4/5 to-transparent hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-4">${stats.totalEarnings}</div>
            <p className="text-xs text-muted-foreground mt-1">
              From {stats.completed} completed repairs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Active Customer Requests */}
      {activeRequests.length > 0 && (
        <Card className="border-chart-5/20 bg-gradient-to-br from-chart-5/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Inbox className="h-5 w-5 text-chart-5" />
              Active Customer Requests
              <Badge variant="secondary" className="ml-2">{activeRequests.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeRequests.map((request) => (
                <div 
                  key={request.id.toString()} 
                  className="flex items-start justify-between p-4 rounded-lg bg-background border hover:border-chart-5/50 transition-colors"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{request.name}</p>
                      <Badge 
                        variant={request.status === 'pending' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {request.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{request.phoneModel}</p>
                    <p className="text-sm">{request.issue}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                      <MapPin className="h-3 w-3" />
                      {request.pickupAddress}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-primary" />
            Recent Repairs
          </CardTitle>
        </CardHeader>
        <CardContent>
          {repairJobs && repairJobs.length > 0 ? (
            <div className="space-y-3">
              {repairJobs.slice(0, 5).map((job) => (
                <div 
                  key={job.id.toString()} 
                  className="flex items-center justify-between p-3 rounded-lg bg-accent/50 hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium">{job.customerName}</p>
                    <p className="text-sm text-muted-foreground">{job.phoneModel}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary">${Number(job.estimatedCost)}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {job.status.toString().replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <img 
                src="/assets/generated/phone-repair-illustration.dim_300x200.png" 
                alt="No repairs" 
                className="w-32 h-24 object-contain mx-auto mb-4 opacity-50"
              />
              <p className="text-muted-foreground">No repairs yet. Add your first repair to get started!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
