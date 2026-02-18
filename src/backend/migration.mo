import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Time "mo:core/Time";

module {
  type OldRepairJob = {
    id : Nat;
    customerName : Text;
    phoneNumber : Text;
    phoneModel : Text;
    issueDescription : Text;
    estimatedCost : Nat;
    status : {
      #pending;
      #inProgress;
      #completed;
    };
    notes : Text;
    createdTime : Time.Time;
    category : Text;
  };

  type OldBusinessInfo = {
    businessName : Text;
    ownerName : Text;
    contactEmail : Text;
    contactPhone : Text;
    address : Text;
    services : [{
      name : Text;
      description : Text;
      price : Nat;
    }];
    additionalInfo : Text;
  };

  type OldActor = {
    repairJobIdCounter : Nat;
    repairJobs : Map.Map<Nat, OldRepairJob>;
    businessInfo : ?OldBusinessInfo;
  };

  type NewRepairJob = OldRepairJob;
  type NewBusinessInfo = OldBusinessInfo;

  type CustomerRepairRequest = {
    id : Nat;
    name : Text;
    phoneModel : Text;
    issue : Text;
    pickupAddress : Text;
    status : Text;
    createdTime : Time.Time;
  };

  type NewActor = {
    repairJobIdCounter : Nat;
    repairJobs : Map.Map<Nat, NewRepairJob>;
    businessInfo : ?NewBusinessInfo;
    repairRequestIdCounter : Nat;
    repairRequests : Map.Map<Nat, CustomerRepairRequest>;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      repairRequestIdCounter = 0;
      repairRequests = Map.empty<Nat, CustomerRepairRequest>();
    };
  };
};
