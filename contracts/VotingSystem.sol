// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BlockchainBasedVotingSystem
 * @dev Educational prototype only. Not for real public elections.
 * It stores aggregate vote counts but does NOT store individual voter choices publicly.
 */
contract VotingSystem {

    // -------------------- DATA STRUCTURES --------------------

    enum ElectionStatus {
        NOT_STARTED,
        ACTIVE,
        ENDED
    }

    struct Candidate {
        uint256 id;
        string name;
        string party;
        uint256 voteCount;
    }

    struct Voter {
        bool isRegistered;
        bool hasVoted;
        // votedCandidateId intentionally NOT stored publicly to preserve ballot secrecy
    }

    // -------------------- STATE VARIABLES --------------------

    address public admin;
    string public electionName;
    ElectionStatus public status;
    uint256 public startTime;
    uint256 public endTime;
    uint256 public totalVotes;

    Candidate[] private candidates;
    mapping(uint256 => uint256) private candidateIndexById; // optional, not used
    mapping(address => Voter) public voters;

    // -------------------- EVENTS --------------------

    event CandidateAdded(uint256 indexed candidateId, string name, string party);
    event VoterRegistered(address indexed voter);
    event ElectionStarted(uint256 startTime, uint256 endTime);
    event VoteCast(address indexed voter);
    event ElectionEnded(uint256 endTime);

    // -------------------- MODIFIERS --------------------

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier onlyBeforeElection() {
        require(status == ElectionStatus.NOT_STARTED, "Election has already started");
        _;
    }

    modifier onlyActiveElection() {
        require(status == ElectionStatus.ACTIVE, "Election is not active");
        _;
    }

    modifier onlyEndedElection() {
        require(status == ElectionStatus.ENDED, "Election has not ended yet");
        _;
    }

    // -------------------- CONSTRUCTOR --------------------

    constructor(string memory _electionName) {
        require(bytes(_electionName).length > 0, "Election name cannot be empty");
        admin = msg.sender;
        electionName = _electionName;
        status = ElectionStatus.NOT_STARTED;
        startTime = 0;
        endTime = 0;
        totalVotes = 0;
    }

    // -------------------- CANDIDATE MANAGEMENT --------------------

    /**
     * @dev Add a candidate. Only admin, only before election starts.
     */
    function addCandidate(string memory _name, string memory _party)
        external
        onlyAdmin
        onlyBeforeElection
    {
        require(bytes(_name).length > 0, "Candidate name cannot be empty");
        uint256 newId = candidates.length;
        candidates.push(Candidate({
            id: newId,
            name: _name,
            party: _party,
            voteCount: 0
        }));
        emit CandidateAdded(newId, _name, _party);
    }

    /**
     * @dev Get candidate details by ID.
     */
    function getCandidate(uint256 _candidateId)
        external
        view
        returns (uint256 id, string memory name, string memory party, uint256 voteCount)
    {
        require(_candidateId < candidates.length, "Invalid candidate ID");
        Candidate storage c = candidates[_candidateId];
        return (c.id, c.name, c.party, c.voteCount);
    }

    /**
     * @dev Get all candidates.
     */
    function getAllCandidates() external view returns (Candidate[] memory) {
        Candidate[] memory result = new Candidate[](candidates.length);
        for (uint256 i = 0; i < candidates.length; i++) {
            result[i] = candidates[i];
        }
        return result;
    }

    /**
     * @dev Get total number of candidates.
     */
    function getCandidateCount() external view returns (uint256) {
        return candidates.length;
    }

    // -------------------- VOTER REGISTRATION --------------------

    /**
     * @dev Register a single voter.
     */
    function registerVoter(address _voter) external onlyAdmin onlyBeforeElection {
        _registerVoter(_voter);
    }

    /**
     * @dev Register multiple voters in one transaction.
     */
    function registerMultipleVoters(address[] memory _voters)
        external
        onlyAdmin
        onlyBeforeElection
    {
        for (uint256 i = 0; i < _voters.length; i++) {
            _registerVoter(_voters[i]);
        }
    }

    /**
     * @dev Internal voter registration helper.
     */
    function _registerVoter(address _voter) private {
        require(_voter != address(0), "Cannot register zero address");
        require(!voters[_voter].isRegistered, "Voter already registered");
        voters[_voter].isRegistered = true;
        voters[_voter].hasVoted = false;
        emit VoterRegistered(_voter);
    }

    /**
     * @dev Check voter eligibility status.
     */
    function getVoterStatus(address _voter)
        external
        view
        returns (bool isRegistered, bool hasVoted)
    {
        return (voters[_voter].isRegistered, voters[_voter].hasVoted);
    }

    // -------------------- ELECTION STATE MANAGEMENT --------------------

    /**
     * @dev Start the election with a duration in minutes.
     */
    function startElection(uint256 _durationMinutes) external onlyAdmin onlyBeforeElection {
        require(_durationMinutes > 0, "Duration must be greater than zero");
        status = ElectionStatus.ACTIVE;
        startTime = block.timestamp;
        endTime = block.timestamp + (_durationMinutes * 1 minutes);
        emit ElectionStarted(startTime, endTime);
    }

    /**
     * @dev End the election.
     * For this educational prototype, admin may end the election manually.
     * In a real system, the end should be time-locked and audited.
     */
    function endElection() external onlyAdmin onlyActiveElection {
        status = ElectionStatus.ENDED;
        endTime = block.timestamp;
        emit ElectionEnded(endTime);
    }

    /**
     * @dev Get current election status and timestamps.
     */
    function getElectionStatus()
        external
        view
        returns (
            uint8 statusCode,
            string memory statusText,
            uint256 startTime_,
            uint256 endTime_,
            uint256 totalVotes_
        )
    {
        if (status == ElectionStatus.NOT_STARTED) {
            statusText = "NOT_STARTED";
        } else if (status == ElectionStatus.ACTIVE) {
            statusText = "ACTIVE";
        } else {
            statusText = "ENDED";
        }
        return (uint8(status), statusText, startTime, endTime, totalVotes);
    }

    // -------------------- VOTING --------------------

    /**
     * @dev Cast a vote for a candidate.
     * Does NOT store which candidate the voter chose publicly.
     */
    function vote(uint256 _candidateId) external onlyActiveElection {
        require(block.timestamp <= endTime, "Election time has ended");
        require(voters[msg.sender].isRegistered, "Voter is not registered");
        require(!voters[msg.sender].hasVoted, "Voter has already voted");
        require(_candidateId < candidates.length, "Invalid candidate ID");

        candidates[_candidateId].voteCount++;
        voters[msg.sender].hasVoted = true;
        totalVotes++;

        emit VoteCast(msg.sender);
    }

    // -------------------- RESULTS --------------------

    /**
     * @dev Get current total votes.
     */
    function getTotalVotes() external view returns (uint256) {
        return totalVotes;
    }

    /**
     * @dev Get winner after election ends.
     * Returns (winnerId, winnerName, winnerVoteCount, isTie).
     * If there is a tie, isTie = true and winnerId refers to the first candidate with max votes.
     */
    function getWinner()
        external
        view
        onlyEndedElection
        returns (
            uint256 winnerId,
            string memory winnerName,
            uint256 winnerVoteCount,
            bool isTie
        )
    {
        require(candidates.length > 0, "No candidates registered");

        uint256 maxVotes = 0;
        uint256 maxIndex = 0;
        bool tie = false;

        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > maxVotes) {
                maxVotes = candidates[i].voteCount;
                maxIndex = i;
                tie = false;
            } else if (candidates[i].voteCount == maxVotes) {
                tie = true;
            }
        }

        return (
            candidates[maxIndex].id,
            candidates[maxIndex].name,
            candidates[maxIndex].voteCount,
            tie
        );
    }
}