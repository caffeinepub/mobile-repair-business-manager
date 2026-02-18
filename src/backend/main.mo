import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Types
  type RepairStatus = {
    #pending;
    #inProgress;
    #completed;
  };

  type RepairJob = {
    id : Nat;
    customerName : Text;
    phoneNumber : Text;
    phoneModel : Text;
    issueDescription : Text;
    estimatedCost : Nat;
    status : RepairStatus;
    notes : Text;
    createdTime : Time.Time;
    category : Text;
  };

  type Service = {
    name : Text;
    description : Text;
    price : Nat;
  };

  type BusinessInfo = {
    businessName : Text;
    ownerName : Text;
    contactEmail : Text;
    contactPhone : Text;
    address : Text;
    services : [Service];
    additionalInfo : Text;
  };

  type CustomerRepairRequest = {
    id : Nat;
    name : Text;
    phoneModel : Text;
    issue : Text;
    pickupAddress : Text;
    status : Text; // "pending", "inProgress", "completed"
    createdTime : Time.Time;
  };

  // Helper module for RepairJob comparison
  module RepairJob {
    public func compareByCost(a : RepairJob, b : RepairJob) : Order.Order {
      Nat.compare(a.estimatedCost, b.estimatedCost);
    };
  };

  // Storage
  var repairJobIdCounter = 0;
  let repairJobs = Map.empty<Nat, RepairJob>();
  var businessInfo : ?BusinessInfo = null;

  // New for repair requests
  var repairRequestIdCounter = 0;
  let repairRequests = Map.empty<Nat, CustomerRepairRequest>();

  // Repair Management
  public shared ({ caller }) func addRepairJob(
    customerName : Text,
    phoneNumber : Text,
    phoneModel : Text,
    issueDescription : Text,
    estimatedCost : Nat,
    notes : Text,
    category : Text,
  ) : async RepairJob {
    let id = repairJobIdCounter;
    repairJobIdCounter += 1;

    let repairJob : RepairJob = {
      id;
      customerName;
      phoneNumber;
      phoneModel;
      issueDescription;
      estimatedCost;
      status = #pending;
      notes;
      createdTime = Time.now();
      category;
    };

    repairJobs.add(id, repairJob);
    repairJob;
  };

  public shared ({ caller }) func editRepairJob(
    id : Nat,
    customerName : Text,
    phoneNumber : Text,
    phoneModel : Text,
    issueDescription : Text,
    estimatedCost : Nat,
    notes : Text,
    category : Text,
  ) : async RepairJob {
    switch (repairJobs.get(id)) {
      case (null) { Runtime.trap("Repair job not found") };
      case (?existing) {
        let updatedJob : RepairJob = {
          id;
          customerName;
          phoneNumber;
          phoneModel;
          issueDescription;
          estimatedCost;
          status = existing.status;
          notes;
          createdTime = existing.createdTime;
          category;
        };
        repairJobs.add(id, updatedJob);
        updatedJob;
      };
    };
  };

  public shared ({ caller }) func deleteRepairJob(id : Nat) : async () {
    if (not repairJobs.containsKey(id)) {
      Runtime.trap("Repair job not found");
    };
    repairJobs.remove(id);
  };

  public shared ({ caller }) func updateRepairStatus(id : Nat, status : RepairStatus) : async RepairJob {
    switch (repairJobs.get(id)) {
      case (null) { Runtime.trap("Repair job not found") };
      case (?existing) {
        let updatedJob : RepairJob = {
          id = existing.id;
          customerName = existing.customerName;
          phoneNumber = existing.phoneNumber;
          phoneModel = existing.phoneModel;
          issueDescription = existing.issueDescription;
          estimatedCost = existing.estimatedCost;
          status;
          notes = existing.notes;
          createdTime = existing.createdTime;
          category = existing.category;
        };
        repairJobs.add(id, updatedJob);
        updatedJob;
      };
    };
  };

  public query ({ caller }) func getRepairJob(id : Nat) : async RepairJob {
    switch (repairJobs.get(id)) {
      case (null) { Runtime.trap("Repair job not found") };
      case (?job) { job };
    };
  };

  public query ({ caller }) func getAllRepairJobs() : async [RepairJob] {
    repairJobs.values().toArray();
  };

  public query ({ caller }) func getRepairJobsByStatus(status : RepairStatus) : async [RepairJob] {
    let filteredIter = repairJobs.values().filter(
      func(job) { job.status == status }
    );
    filteredIter.toArray();
  };

  public query ({ caller }) func getRepairJobsByCost() : async [RepairJob] {
    let jobs = repairJobs.values().toArray();
    jobs.sort(RepairJob.compareByCost);
  };

  public shared ({ caller }) func setBusinessInfo(
    businessName : Text,
    ownerName : Text,
    contactEmail : Text,
    contactPhone : Text,
    address : Text,
    services : [Service],
    additionalInfo : Text,
  ) : async BusinessInfo {
    let info : BusinessInfo = {
      businessName;
      ownerName;
      contactEmail;
      contactPhone;
      address;
      services;
      additionalInfo;
    };
    businessInfo := ?info;
    info;
  };

  public query ({ caller }) func getBusinessInfo() : async BusinessInfo {
    switch (businessInfo) {
      case (null) { Runtime.trap("Business info not found") };
      case (?info) { info };
    };
  };

  // Example setter functions for predefined services and additional info
  public shared ({ caller }) func updateSmallBusinessServices(services : [Service]) : async () {
    switch (businessInfo) {
      case (null) { Runtime.trap("Business info not found") };
      case (?info) {
        let updatedInfo : BusinessInfo = {
          businessName = info.businessName;
          ownerName = info.ownerName;
          contactEmail = info.contactEmail;
          contactPhone = info.contactPhone;
          address = info.address;
          services;
          additionalInfo = info.additionalInfo;
        };
        businessInfo := ?updatedInfo;
      };
    };
  };

  public shared ({ caller }) func updateAdditionalInfo(additionalInfo : Text) : async () {
    switch (businessInfo) {
      case (null) { Runtime.trap("Business info not found") };
      case (?info) {
        let updatedInfo : BusinessInfo = {
          businessName = info.businessName;
          ownerName = info.ownerName;
          contactEmail = info.contactEmail;
          contactPhone = info.contactPhone;
          address = info.address;
          services = info.services;
          additionalInfo;
        };
        businessInfo := ?updatedInfo;
      };
    };
  };

  // Customer Repair Request System

  public shared ({ caller }) func submitRepairRequest(
    name : Text,
    phoneModel : Text,
    issue : Text,
    pickupAddress : Text,
  ) : async CustomerRepairRequest {
    let activeRequests = await getActiveRepairRequestCount();
    if (activeRequests >= 2) {
      Runtime.trap("Sorry, I'm currently working on 2 repairs. Please check back later.");
    };

    let id = repairRequestIdCounter;
    repairRequestIdCounter += 1;

    let request : CustomerRepairRequest = {
      id;
      name;
      phoneModel;
      issue;
      pickupAddress;
      status = "pending";
      createdTime = Time.now();
    };

    repairRequests.add(id, request);
    request;
  };

  public shared ({ caller }) func updateRepairRequestStatus(id : Nat, status : Text) : async CustomerRepairRequest {
    switch (repairRequests.get(id)) {
      case (null) { Runtime.trap("Repair request not found") };
      case (?existing) {
        let updatedRequest : CustomerRepairRequest = {
          id = existing.id;
          name = existing.name;
          phoneModel = existing.phoneModel;
          issue = existing.issue;
          pickupAddress = existing.pickupAddress;
          status;
          createdTime = existing.createdTime;
        };
        repairRequests.add(id, updatedRequest);
        updatedRequest;
      };
    };
  };

  public shared ({ caller }) func deleteRepairRequest(id : Nat) : async () {
    if (not repairRequests.containsKey(id)) {
      Runtime.trap("Repair request not found");
    };
    repairRequests.remove(id);
  };

  public query ({ caller }) func getRepairRequest(id : Nat) : async CustomerRepairRequest {
    switch (repairRequests.get(id)) {
      case (null) { Runtime.trap("Repair request not found") };
      case (?request) { request };
    };
  };

  public query ({ caller }) func getAllRepairRequests() : async [CustomerRepairRequest] {
    repairRequests.values().toArray();
  };

  public query ({ caller }) func getRepairRequestsByStatus(status : Text) : async [CustomerRepairRequest] {
    let filteredIter = repairRequests.values().filter(
      func(request) { request.status == status }
    );
    filteredIter.toArray();
  };

  public query ({ caller }) func getActiveRepairRequestCount() : async Nat {
    let activeRequests = repairRequests.values().filter(
      func(request) {
        request.status == "pending" or request.status == "inProgress";
      }
    );
    activeRequests.size();
  };

  public shared ({ caller }) func isRequestFormAvailable() : async Bool {
    let activeRequests = await getActiveRepairRequestCount();
    activeRequests < 2;
  };
};
