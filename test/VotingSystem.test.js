const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingSystem", function () {
  let VotingSystem;
  let voting;
  let admin;
  let voterA;
  let voterB;
  let voterC;
  let unregistered;

  beforeEach(async function () {
    [admin, voterA, voterB, voterC, unregistered] = await ethers.getSigners();
    VotingSystem = await ethers.getContractFactory("VotingSystem");
    voting = await VotingSystem.deploy("Student Council Election 2026");
    await voting.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct admin", async function () {
      expect(await voting.admin()).to.equal(admin.address);
    });

    it("Should set the correct election name", async function () {
      expect(await voting.electionName()).to.equal("Student Council Election 2026");
    });

    it("Should start with NOT_STARTED status", async function () {
      const [statusCode, statusText] = await voting.getElectionStatus();
      expect(statusCode).to.equal(0);
      expect(statusText).to.equal("NOT_STARTED");
    });
  });

  describe("Candidate Management", function () {
    it("Should allow admin to add candidate", async function () {
      await expect(voting.connect(admin).addCandidate("Alice Johnson", "Tech Party"))
        .to.emit(voting, "CandidateAdded")
        .withArgs(0, "Alice Johnson", "Tech Party");

      const count = await voting.getCandidateCount();
      expect(count).to.equal(1);

      const [id, name, party, voteCount] = await voting.getCandidate(0);
      expect(id).to.equal(0);
      expect(name).to.equal("Alice Johnson");
      expect(party).to.equal("Tech Party");
      expect(voteCount).to.equal(0);
    });

    it("Should reject non-admin adding candidate", async function () {
      await expect(
        voting.connect(voterA).addCandidate("Bob Smith", "Green Party")
      ).to.be.revertedWith("Only admin can perform this action");
    });

    it("Should reject empty candidate name", async function () {
      await expect(
        voting.connect(admin).addCandidate("", "Independent")
      ).to.be.revertedWith("Candidate name cannot be empty");
    });
  });

  describe("Voter Registration", function () {
    it("Should allow admin to register voter", async function () {
      await expect(voting.connect(admin).registerVoter(voterA.address))
        .to.emit(voting, "VoterRegistered")
        .withArgs(voterA.address);

      const [isRegistered, hasVoted] = await voting.getVoterStatus(voterA.address);
      expect(isRegistered).to.equal(true);
      expect(hasVoted).to.equal(false);
    });

    it("Should reject duplicate voter registration", async function () {
      await voting.connect(admin).registerVoter(voterA.address);
      await expect(
        voting.connect(admin).registerVoter(voterA.address)
      ).to.be.revertedWith("Voter already registered");
    });

    it("Should reject zero address registration", async function () {
      await expect(
        voting.connect(admin).registerVoter(ethers.ZeroAddress)
      ).to.be.revertedWith("Cannot register zero address");
    });

    it("Should reject registration after election starts", async function () {
      await voting.connect(admin).startElection(60);
      await expect(
        voting.connect(admin).registerVoter(voterB.address)
      ).to.be.revertedWith("Election has already started");
    });
  });

  describe("Election State Management", function () {
    it("Should allow admin to start election", async function () {
      await expect(voting.connect(admin).startElection(60))
        .to.emit(voting, "ElectionStarted");

      const [statusCode, statusText] = await voting.getElectionStatus();
      expect(statusCode).to.equal(1);
      expect(statusText).to.equal("ACTIVE");
    });

    it("Should reject start if already active", async function () {
      await voting.connect(admin).startElection(60);
      await expect(
        voting.connect(admin).startElection(60)
      ).to.be.revertedWith("Election has already started");
    });
  });

  describe("Voting", function () {
    beforeEach(async function () {
      await voting.connect(admin).addCandidate("Alice Johnson", "Tech Party");
      await voting.connect(admin).addCandidate("Bob Smith", "Green Party");
      await voting.connect(admin).registerVoter(voterA.address);
      await voting.connect(admin).registerVoter(voterB.address);
    });

    it("Should reject vote before election starts", async function () {
      await expect(
        voting.connect(voterA).vote(0)
      ).to.be.revertedWith("Election is not active");
    });

    it("Should allow registered voter to vote", async function () {
      await voting.connect(admin).startElection(60);

      await expect(voting.connect(voterA).vote(0))
        .to.emit(voting, "VoteCast")
        .withArgs(voterA.address);

      const [, , , voteCount] = await voting.getCandidate(0);
      expect(voteCount).to.equal(1);

      const totalVotes = await voting.getTotalVotes();
      expect(totalVotes).to.equal(1);
    });

    it("Should reject double vote", async function () {
      await voting.connect(admin).startElection(60);
      await voting.connect(voterA).vote(0);

      await expect(
        voting.connect(voterA).vote(1)
      ).to.be.revertedWith("Voter has already voted");
    });

    it("Should reject unregistered voter", async function () {
      await voting.connect(admin).startElection(60);
      await expect(
        voting.connect(unregistered).vote(0)
      ).to.be.revertedWith("Voter is not registered");
    });

    it("Should reject invalid candidate ID", async function () {
      await voting.connect(admin).startElection(60);
      await expect(
        voting.connect(voterA).vote(99)
      ).to.be.revertedWith("Invalid candidate ID");
    });
  });

  describe("End Election and Results", function () {
    beforeEach(async function () {
      await voting.connect(admin).addCandidate("Alice Johnson", "Tech Party");
      await voting.connect(admin).addCandidate("Bob Smith", "Green Party");
      await voting.connect(admin).registerVoter(voterA.address);
      await voting.connect(admin).registerVoter(voterB.address);
      await voting.connect(admin).startElection(60);
    });

    it("Should allow admin to end election", async function () {
      await expect(voting.connect(admin).endElection())
        .to.emit(voting, "ElectionEnded");

      const [statusCode, statusText] = await voting.getElectionStatus();
      expect(statusCode).to.equal(2);
      expect(statusText).to.equal("ENDED");
    });

    it("Should reject vote after election ends", async function () {
      await voting.connect(admin).endElection();
      await expect(
        voting.connect(voterA).vote(0)
      ).to.be.revertedWith("Election is not active");
    });

    it("Should calculate winner correctly", async function () {
      await voting.connect(voterA).vote(0);
      await voting.connect(voterB).vote(0);
      await voting.connect(admin).endElection();

      const [winnerId, winnerName, winnerVotes, isTie] = await voting.getWinner();
      expect(winnerId).to.equal(0);
      expect(winnerName).to.equal("Alice Johnson");
      expect(winnerVotes).to.equal(2);
      expect(isTie).to.equal(false);
    });

    it("Should handle tie correctly", async function () {
      await voting.connect(voterA).vote(0);
      await voting.connect(voterB).vote(1);
      await voting.connect(admin).endElection();

      const [winnerId, winnerName, winnerVotes, isTie] = await voting.getWinner();
      expect(isTie).to.equal(true);
      // winnerId will be 0 (first candidate with max votes)
      expect(winnerId).to.equal(0);
      expect(winnerVotes).to.equal(1);
    });
  });
});