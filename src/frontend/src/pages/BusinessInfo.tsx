import { useState, useEffect } from 'react';
import { useGetBusinessInfo, useSetBusinessInfo, useSubmitRepairRequest, useIsRequestFormAvailable, useGetActiveRepairRequestCount } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Building2, Mail, Phone, MapPin, Edit, Save, Plus, Trash2, Send, AlertCircle } from 'lucide-react';
import { Service } from '../backend';
import { toast } from 'sonner';
import { Skeleton } from '../components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';

export default function BusinessInfo() {
  const { data: businessInfo, isLoading } = useGetBusinessInfo();
  const setBusinessInfo = useSetBusinessInfo();
  const submitRequest = useSubmitRepairRequest();
  const { data: isFormAvailable, isLoading: isLoadingAvailability } = useIsRequestFormAvailable();
  const { data: activeCount } = useGetActiveRepairRequestCount();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    contactEmail: '',
    contactPhone: '',
    address: '',
    additionalInfo: '',
  });

  const [services, setServices] = useState<Service[]>([]);
  const [newService, setNewService] = useState({ name: '', description: '', price: '' });

  const [requestForm, setRequestForm] = useState({
    name: '',
    phoneModel: '',
    issue: '',
    pickupAddress: '',
  });

  useEffect(() => {
    if (businessInfo) {
      setFormData({
        businessName: businessInfo.businessName,
        ownerName: businessInfo.ownerName,
        contactEmail: businessInfo.contactEmail,
        contactPhone: businessInfo.contactPhone,
        address: businessInfo.address,
        additionalInfo: businessInfo.additionalInfo,
      });
      setServices(businessInfo.services);
    } else {
      // Set default values for first-time setup
      setFormData({
        businessName: 'Mobile Repair Pro',
        ownerName: 'Young Technician',
        contactEmail: 'contact@mobilerepair.com',
        contactPhone: '+1 (555) 123-4567',
        address: '123 Tech Street, City, State 12345',
        additionalInfo: 'Fast, reliable, and affordable mobile repair services. We fix all major brands!',
      });
      setServices([
        { name: 'Screen Replacement', description: 'Replace cracked or damaged screens', price: BigInt(80) },
        { name: 'Battery Replacement', description: 'Install new high-quality batteries', price: BigInt(50) },
        { name: 'Water Damage Repair', description: 'Professional water damage restoration', price: BigInt(100) },
        { name: 'Charging Port Repair', description: 'Fix charging port issues', price: BigInt(60) },
      ]);
    }
  }, [businessInfo]);

  const handleSave = async () => {
    if (!formData.businessName || !formData.ownerName || !formData.contactEmail || !formData.contactPhone) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await setBusinessInfo.mutateAsync({
        businessName: formData.businessName,
        ownerName: formData.ownerName,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone,
        address: formData.address,
        services: services,
        additionalInfo: formData.additionalInfo,
      });
      toast.success('Business information updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update business information');
    }
  };

  const handleAddService = () => {
    if (!newService.name || !newService.price) {
      toast.error('Please fill in service name and price');
      return;
    }

    setServices([
      ...services,
      {
        name: newService.name,
        description: newService.description,
        price: BigInt(newService.price),
      },
    ]);
    setNewService({ name: '', description: '', price: '' });
    toast.success('Service added!');
  };

  const handleRemoveService = (index: number) => {
    setServices(services.filter((_, i) => i !== index));
    toast.success('Service removed!');
  };

  const handleSubmitRequest = async () => {
    if (!requestForm.name || !requestForm.phoneModel || !requestForm.issue || !requestForm.pickupAddress) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await submitRequest.mutateAsync({
        name: requestForm.name,
        phoneModel: requestForm.phoneModel,
        issue: requestForm.issue,
        pickupAddress: requestForm.pickupAddress,
      });
      toast.success('Repair request submitted successfully! We will contact you soon.');
      setRequestForm({
        name: '',
        phoneModel: '',
        issue: '',
        pickupAddress: '',
      });
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to submit repair request';
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Business Information</h2>
          <p className="text-muted-foreground">Manage your business details and services</p>
        </div>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit Info
          </Button>
        )}
      </div>

      <Tabs defaultValue="info" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
          <TabsTrigger value="info">Business Info</TabsTrigger>
          <TabsTrigger value="request">Customer Request</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Business Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="businessName">Business Name *</Label>
                      <Input
                        id="businessName"
                        value={formData.businessName}
                        onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ownerName">Owner Name *</Label>
                      <Input
                        id="ownerName"
                        value={formData.ownerName}
                        onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">Contact Email *</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactPhone">Contact Phone *</Label>
                      <Input
                        id="contactPhone"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="additionalInfo">Additional Information</Label>
                    <Textarea
                      id="additionalInfo"
                      value={formData.additionalInfo}
                      onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button onClick={handleSave} disabled={setBusinessInfo.isPending}>
                      <Save className="mr-2 h-4 w-4" />
                      {setBusinessInfo.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Business Name</p>
                      <p className="font-medium">{formData.businessName}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Owner Name</p>
                      <p className="font-medium">{formData.ownerName}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </p>
                      <p className="font-medium">{formData.contactEmail}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Phone
                      </p>
                      <p className="font-medium">{formData.contactPhone}</p>
                    </div>
                  </div>
                  {formData.address && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Address
                      </p>
                      <p className="font-medium">{formData.address}</p>
                    </div>
                  )}
                  {formData.additionalInfo && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">About</p>
                      <p className="text-sm">{formData.additionalInfo}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Services Offered</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {services.length > 0 ? (
                <div className="grid gap-3">
                  {services.map((service, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 rounded-lg bg-accent/50 hover:bg-accent transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{service.name}</p>
                        {service.description && (
                          <p className="text-sm text-muted-foreground">{service.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-semibold text-primary">${Number(service.price)}</p>
                        {isEditing && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveService(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No services added yet</p>
              )}

              {isEditing && (
                <div className="pt-4 border-t space-y-4">
                  <h4 className="font-medium">Add New Service</h4>
                  <div className="grid gap-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input
                        placeholder="Service name"
                        value={newService.name}
                        onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                      />
                      <Input
                        placeholder="Price ($)"
                        type="number"
                        value={newService.price}
                        onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                      />
                    </div>
                    <Input
                      placeholder="Description (optional)"
                      value={newService.description}
                      onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    />
                    <Button onClick={handleAddService} variant="outline" className="w-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Service
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="request" className="space-y-6">
          {!isLoadingAvailability && !isFormAvailable && (
            <Alert className="border-chart-2/20 bg-chart-2/5">
              <AlertCircle className="h-4 w-4 text-chart-2" />
              <AlertTitle>Capacity Reached</AlertTitle>
              <AlertDescription>
                Sorry, I'm currently working on 2 repairs. Please check back later.
              </AlertDescription>
            </Alert>
          )}

          {activeCount !== undefined && (
            <Card className="border-chart-1/20 bg-gradient-to-br from-chart-1/5 to-transparent">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Active Repairs</p>
                    <p className="text-2xl font-bold text-chart-1">{Number(activeCount)} / 2</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Capacity Status</p>
                    <p className="text-sm font-medium">
                      {Number(activeCount) < 2 ? '✓ Accepting Requests' : '⏸ At Capacity'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Submit a Repair Request</CardTitle>
              <p className="text-sm text-muted-foreground">
                Fill out this form to request a repair service
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="req-name">Your Name *</Label>
                  <Input
                    id="req-name"
                    value={requestForm.name}
                    onChange={(e) => setRequestForm({ ...requestForm, name: e.target.value })}
                    placeholder="John Doe"
                    disabled={!isFormAvailable}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="req-device">Phone Model *</Label>
                  <Input
                    id="req-device"
                    value={requestForm.phoneModel}
                    onChange={(e) => setRequestForm({ ...requestForm, phoneModel: e.target.value })}
                    placeholder="iPhone 14 Pro"
                    disabled={!isFormAvailable}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="req-address">Pickup Address *</Label>
                <Input
                  id="req-address"
                  value={requestForm.pickupAddress}
                  onChange={(e) => setRequestForm({ ...requestForm, pickupAddress: e.target.value })}
                  placeholder="123 Main St, City, State 12345"
                  disabled={!isFormAvailable}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="req-issue">Issue Description *</Label>
                <Textarea
                  id="req-issue"
                  value={requestForm.issue}
                  onChange={(e) => setRequestForm({ ...requestForm, issue: e.target.value })}
                  placeholder="Describe the issue with your device..."
                  rows={4}
                  disabled={!isFormAvailable}
                />
              </div>
              <Button 
                onClick={handleSubmitRequest} 
                className="w-full" 
                size="lg"
                disabled={!isFormAvailable || submitRequest.isPending}
              >
                <Send className="mr-2 h-4 w-4" />
                {submitRequest.isPending ? 'Submitting...' : 'Submit Request'}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-chart-1/5 to-chart-2/5 border-chart-1/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <img 
                  src="/assets/generated/phone-repair-illustration.dim_300x200.png" 
                  alt="Repair Service" 
                  className="w-24 h-16 object-contain"
                />
                <div>
                  <h3 className="font-semibold mb-2">Why Choose Us?</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>✓ Fast turnaround time</li>
                    <li>✓ Quality parts and service</li>
                    <li>✓ Affordable pricing</li>
                    <li>✓ Experienced technician</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
