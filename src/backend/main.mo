import Principal "mo:core/Principal";
import List "mo:core/List";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

actor {
  type Score = Nat;
  type GameLevel = Text;

  module GameLevel {
    public func compare(level1 : GameLevel, level2 : GameLevel) : Order.Order {
      Text.compare(level1, level2);
    };
  };

  type Player = {
    id : Principal;
    completedLevels : Map.Map<GameLevel, Score>;
  };

  module Player {
    public func compare(player1 : Player, player2 : Player) : Order.Order {
      Principal.compare(player1.id, player2.id);
    };
  };

  let players = Map.empty<Principal, Player>();

  // Update progress for a completed level
  public shared ({ caller }) func saveLevelScore(level : GameLevel, score : Score) : async () {
    switch (players.get(caller)) {
      case (null) {
        let newPlayer : Player = {
          id = caller;
          completedLevels = Map.singleton(level, score);
        };
        players.add(caller, newPlayer);
      };
      case (?player) {
        if (player.completedLevels.containsKey(level)) {
          Runtime.trap("Level already completed!") : ();
        } else {
          let newCompletedLevels = Map.empty<GameLevel, Score>();
          // Copy existing levels
          let iter = player.completedLevels.entries();
          for ((gameLevel, levelScore) in iter) {
            newCompletedLevels.add(gameLevel, levelScore);
          };
          // Add the new completed level
          newCompletedLevels.add(level, score);
          let updatedPlayer = {
            id = player.id;
            completedLevels = newCompletedLevels;
          };
          players.add(caller, updatedPlayer);
        };
      };
    };
  };

  // Get all levels and scores for a player
  public query ({ caller }) func getPlayerProgress() : async [(GameLevel, Score)] {
    switch (players.get(caller)) {
      case (null) { Runtime.trap("No progress found for player.") : [(GameLevel, Score)] };
      case (?player) { player.completedLevels.entries().toArray() };
    };
  };

  // Get sorted leaderboard by total score
  public query ({ caller }) func getLeaderboard() : async [(Principal, Score)] {
    let iter = players.values();
    let entries = List.empty<(Principal, Score)>();

    for (player in iter) {
      var totalScore = 0;
      let completedLevelsIter = player.completedLevels.values();
      for (score in completedLevelsIter) {
        totalScore += score;
      };
      entries.add((player.id, totalScore));
    };

    let array = entries.values().toArray();

    array.sort(
      func(entry1, entry2) {
        switch (Principal.compare(entry1.0, entry2.0)) {
          case (#equal) { Nat.compare(entry2.1, entry1.1) };
          case (order) { order };
        };
      }
    );
  };

  // Query total number of players
  public query ({ caller }) func getPlayerCount() : async Nat {
    players.size();
  };
};
