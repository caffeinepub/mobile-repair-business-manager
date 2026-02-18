import { useState } from 'react';
import { useGetAllRepairJobs, useAddRepairJob, useEditRepairJob, useDeleteRepairJob, useUpdateRepairStatus } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Plus, Edit, Trash2, Phone, Smartphone, DollarSign, FileText } from 'lucide-react';
import { RepairJob, RepairStatus } from '../backend';
import { toast } from 'sonner';
import { Skeleton } from '../components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';

export default function Repairs() {
  const { data: repairJobs, isLoading } = useGetAllRepairJobs();
  const addRepairJob = useAddRepairJob();
  const editRepairJob = useEditRepairJob();
  const deleteRepairJob = useDeleteRepairJob();
  const updateStatus = useUpdateRepairStatus();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<RepairJob | null>(null);
  const [deleteJobId, setDeleteJobId] = useState<bigint | null>(null);

  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    phoneModel: '',
    issueDescription: '',
    estimatedCost: '',
    notes: '',
    category: 'Screen Replacement',
  });

  const resetForm = () => {
    setFormData({
      customerName: '',
      phoneNumber: '',
      phoneModel: '',
      issueDescription: '',
      estimatedCost: '',
      notes: '',
      category: 'Screen Replacement',
    });
  };

  const handleAdd = async () => {
    if (!formData.customerName || !formData.phoneNumber || !formData.phoneModel || !formData.issueDescription || !formData.estimatedCost) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await addRepairJob.mutateAsync({
        customerName: formData.customerName,
        phoneNumber: formData.phoneNumber,
        phoneModel: formData.phoneModel,
        issueDescription: formData.issueDescription,
        estimatedCost: BigInt(formData.estimatedCost),
        notes: formData.notes,
        category: formData.category,
      });
      toast.success('Repair job added successfully!');
      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Failed to add repair job');
    }
  };

  const handleEdit = async () => {
    if (!editingJob || !formData.customerName || !formData.phoneNumber || !formData.phoneModel || !formData.issueDescription || !formData.estimatedCost) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await editRepairJob.mutateAsync({
        id: editingJob.id,
        customerName: formData.customerName,
        phoneNumber: formData.phoneNumber,
        phoneModel: formData.phoneModel,
        issueDescription: formData.issueDescription,
        estimatedCost: BigInt(formData.estimatedCost),
        notes: formData.notes,
        category: formData.category,
      });
      toast.success('Repair job updated successfully!');
      setIsEditDialogOpen(false);
      setEditingJob(null);
      resetForm();
    } catch (error) {
      toast.error('Failed to update repair job');
    }
  };

  const handleDelete = async () => {
    if (!deleteJobId) return;

    try {
      await deleteRepairJob.mutateAsync(deleteJobId);
      toast.success('Repair job deleted successfully!');
      setDeleteJobId(null);
    } catch (error) {
      toast.error('Failed to delete repair job');
    }
  };

  const handleStatusChange = async (id: bigint, status: RepairStatus) => {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success('Status updated successfully!');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const openEditDialog = (job: RepairJob) => {
    setEditingJob(job);
    setFormData({
      customerName: job.customerName,
      phoneNumber: job.phoneNumber,
      phoneModel: job.phoneModel,
      issueDescription: job.issueDescription,
      estimatedCost: job.estimatedCost.toString(),
      notes: job.notes,
      category: job.category,
    });
    setIsEditDialogOpen(true);
  };

  const getStatusBadge = (status: RepairStatus) => {
    switch (status) {
      case RepairStatus.pending:
        return <Badge variant="outline" className="bg-chart-2/10 text-chart-2 border-chart-2/20">Pending</Badge>;
      case RepairStatus.inProgress:
        return <Badge variant="outline" className="bg-chart-3/10 text-chart-3 border-chart-3/20">In Progress</Badge>;
      case RepairStatus.completed:
        return <Badge variant="outline" className="bg-chart-4/10 text-chart-4 border-chart-4/20">Completed</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Repair Jobs</h2>
          <p className="text-muted-foreground">Manage all your repair jobs in one place</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="bg-gradient-to-r from-chart-1 to-chart-2 hover:opacity-90">
              <Plus className="mr-2 h-4 w-4" />
              Add Repair
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Repair Job</DialogTitle>
              <DialogDescription>Fill in the details for the new repair job</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Customer Name *</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Phone Number *</Label>
                  <Input
                    id="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phoneModel">Phone Model *</Label>
                  <Input
                    id="phoneModel"
                    value={formData.phoneModel}
                    onChange={(e) => setFormData({ ...formData, phoneModel: e.target.value })}
                    placeholder="iPhone 14 Pro"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Screen Replacement">Screen Replacement</SelectItem>
                      <SelectItem value="Battery Replacement">Battery Replacement</SelectItem>
                      <SelectItem value="Water Damage">Water Damage</SelectItem>
                      <SelectItem value="Charging Port">Charging Port</SelectItem>
                      <SelectItem value="Camera Repair">Camera Repair</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="issueDescription">Issue Description *</Label>
                <Textarea
                  id="issueDescription"
                  value={formData.issueDescription}
                  onChange={(e) => setFormData({ ...formData, issueDescription: e.target.value })}
                  placeholder="Describe the issue..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedCost">Estimated Cost ($) *</Label>
                <Input
                  id="estimatedCost"
                  type="number"
                  value={formData.estimatedCost}
                  onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                  placeholder="50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes..."
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAdd} disabled={addRepairJob.isPending}>
                {addRepairJob.isPending ? 'Adding...' : 'Add Repair'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {repairJobs && repairJobs.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {repairJobs.map((job) => (
            <Card key={job.id.toString()} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{job.customerName}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{job.category}</p>
                  </div>
                  {getStatusBadge(job.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{job.phoneNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Smartphone className="h-4 w-4" />
                    <span>{job.phoneModel}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    <span className="font-semibold text-foreground">${Number(job.estimatedCost)}</span>
                  </div>
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <FileText className="h-4 w-4 mt-0.5" />
                    <span className="line-clamp-2">{job.issueDescription}</span>
                  </div>
                </div>

                <div className="pt-3 border-t space-y-2">
                  <Label className="text-xs">Update Status</Label>
                  <Select
                    value={job.status}
                    onValueChange={(value) => handleStatusChange(job.id, value as RepairStatus)}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={RepairStatus.pending}>Pending</SelectItem>
                      <SelectItem value={RepairStatus.inProgress}>In Progress</SelectItem>
                      <SelectItem value={RepairStatus.completed}>Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openEditDialog(job)}
                  >
                    <Edit className="mr-2 h-3 w-3" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => setDeleteJobId(job.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <img 
              src="/assets/generated/phone-repair-illustration.dim_300x200.png" 
              alt="No repairs" 
              className="w-48 h-32 object-contain mb-6 opacity-50"
            />
            <h3 className="text-xl font-semibold mb-2">No Repair Jobs Yet</h3>
            <p className="text-muted-foreground mb-6">Get started by adding your first repair job</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Repair
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Repair Job</DialogTitle>
            <DialogDescription>Update the details for this repair job</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-customerName">Customer Name *</Label>
                <Input
                  id="edit-customerName"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phoneNumber">Phone Number *</Label>
                <Input
                  id="edit-phoneNumber"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phoneModel">Phone Model *</Label>
                <Input
                  id="edit-phoneModel"
                  value={formData.phoneModel}
                  onChange={(e) => setFormData({ ...formData, phoneModel: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Screen Replacement">Screen Replacement</SelectItem>
                    <SelectItem value="Battery Replacement">Battery Replacement</SelectItem>
                    <SelectItem value="Water Damage">Water Damage</SelectItem>
                    <SelectItem value="Charging Port">Charging Port</SelectItem>
                    <SelectItem value="Camera Repair">Camera Repair</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-issueDescription">Issue Description *</Label>
              <Textarea
                id="edit-issueDescription"
                value={formData.issueDescription}
                onChange={(e) => setFormData({ ...formData, issueDescription: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-estimatedCost">Estimated Cost ($) *</Label>
              <Input
                id="edit-estimatedCost"
                type="number"
                value={formData.estimatedCost}
                onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={editRepairJob.isPending}>
              {editRepairJob.isPending ? 'Updating...' : 'Update Repair'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteJobId} onOpenChange={() => setDeleteJobId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the repair job.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
