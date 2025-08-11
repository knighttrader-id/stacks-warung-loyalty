
import { describe, expect, it, beforeEach } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const alice = accounts.get("wallet_1")!;
const bob = accounts.get("wallet_2")!;
const charlie = accounts.get("wallet_3")!;

describe("Warung Loyalty Token Tests", () => {
  beforeEach(() => {
    // Reset simnet state before each test to avoid interference
    simnet.setEpoch("2.4");
  });

  it("should have correct metadata", () => {
    // Check token name
    const name = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-name",
      [],
      deployer
    );
    expect(name.result).toBeOk(Cl.some(Cl.buffer(Buffer.from("Warung Loyalty Token", "utf8"))));

    // Check token symbol
    const symbol = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-symbol",
      [],
      deployer
    );
    expect(symbol.result).toBeOk(Cl.some(Cl.buffer(Buffer.from("WLT", "utf8"))));

    // Check decimals
    const decimals = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-decimals",
      [],
      deployer
    );
    expect(decimals.result).toBeOk(Cl.uint(6));

    // Check initial total supply
    const totalSupply = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-total-supply",
      [],
      deployer
    );
    expect(totalSupply.result).toBeOk(Cl.uint(0));
  });

  it("should allow owner to mint tokens", () => {
    // Mint 1000 tokens to Alice
    const mintResult = simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(1000), Cl.principal(alice)],
      deployer
    );
    expect(mintResult.result).toBeOk(Cl.bool(true));

    // Check Alice's balance
    const aliceBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(alice)],
      deployer
    );
    expect(aliceBalance.result).toBeOk(Cl.uint(1000));

    // Check total supply
    const totalSupply = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-total-supply",
      [],
      deployer
    );
    expect(totalSupply.result).toBeOk(Cl.uint(1000));
  });

  it("should reject mint from non-owner", () => {
    const mintResult = simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(500), Cl.principal(bob)],
      alice // Alice tries to mint, but she's not the owner
    );
    expect(mintResult.result).toBeErr(Cl.uint(100)); // ERR-OWNER-ONLY
  });

  it("should allow token transfers", () => {
    // First mint tokens to Alice
    simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(1000), Cl.principal(alice)],
      deployer
    );

    // Alice transfers 300 tokens to Bob
    const transferResult = simnet.callPublicFn(
      "warung-loyalty-token",
      "transfer",
      [
        Cl.uint(300),
        Cl.principal(alice),
        Cl.principal(bob),
        Cl.none()
      ],
      alice
    );
    expect(transferResult.result).toBeOk(Cl.bool(true));

    // Check balances after transfer
    const aliceBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(alice)],
      deployer
    );
    expect(aliceBalance.result).toBeOk(Cl.uint(700));

    const bobBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(bob)],
      deployer
    );
    expect(bobBalance.result).toBeOk(Cl.uint(300));

    // Total supply should remain unchanged
    const totalSupply = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-total-supply",
      [],
      deployer
    );
    expect(totalSupply.result).toBeOk(Cl.uint(1000));
  });

  it("should reject transfers from wrong sender", () => {
    // Mint tokens to Alice
    simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(1000), Cl.principal(alice)],
      deployer
    );

    // Bob tries to transfer Alice's tokens (should fail)
    const transferResult = simnet.callPublicFn(
      "warung-loyalty-token",
      "transfer",
      [
        Cl.uint(100),
        Cl.principal(alice),
        Cl.principal(bob),
        Cl.none()
      ],
      bob // Bob is not Alice, so this should fail
    );
    expect(transferResult.result).toBeErr(Cl.uint(101)); // ERR-NOT-TOKEN-OWNER
  });

  it("should allow self-burn", () => {
    // Mint tokens to Alice
    simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(1000), Cl.principal(alice)],
      deployer
    );

    // Alice burns 200 of her own tokens
    const burnResult = simnet.callPublicFn(
      "warung-loyalty-token",
      "burn",
      [Cl.uint(200), Cl.principal(alice)],
      alice
    );
    expect(burnResult.result).toBeOk(Cl.bool(true));

    // Check Alice's balance after burn
    const aliceBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(alice)],
      deployer
    );
    expect(aliceBalance.result).toBeOk(Cl.uint(800));

    // Check total supply after burn
    const totalSupply = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-total-supply",
      [],
      deployer
    );
    expect(totalSupply.result).toBeOk(Cl.uint(800));
  });

  it("should allow owner to burn any user's tokens", () => {
    // Mint tokens to Alice
    simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(1000), Cl.principal(alice)],
      deployer
    );

    // Owner burns 300 tokens from Alice
    const burnResult = simnet.callPublicFn(
      "warung-loyalty-token",
      "burn",
      [Cl.uint(300), Cl.principal(alice)],
      deployer // Owner burns Alice's tokens
    );
    expect(burnResult.result).toBeOk(Cl.bool(true));

    // Check Alice's balance after owner burn
    const aliceBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(alice)],
      deployer
    );
    expect(aliceBalance.result).toBeOk(Cl.uint(700));

    // Check total supply after burn
    const totalSupply = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-total-supply",
      [],
      deployer
    );
    expect(totalSupply.result).toBeOk(Cl.uint(700));
  });

  it("should reject unauthorized burn", () => {
    // Mint tokens to Alice
    simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(1000), Cl.principal(alice)],
      deployer
    );

    // Bob tries to burn Alice's tokens (should fail)
    const burnResult = simnet.callPublicFn(
      "warung-loyalty-token",
      "burn",
      [Cl.uint(100), Cl.principal(alice)],
      bob // Bob is neither Alice nor the owner
    );
    expect(burnResult.result).toBeErr(Cl.uint(100)); // ERR-OWNER-ONLY
  });

  it("should handle complex token operations", () => {
    // Mint tokens to multiple users
    simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(500), Cl.principal(alice)],
      deployer
    );
    
    simnet.callPublicFn(
      "warung-loyalty-token",
      "mint",
      [Cl.uint(300), Cl.principal(bob)],
      deployer
    );

    // Transfer between users
    simnet.callPublicFn(
      "warung-loyalty-token",
      "transfer",
      [Cl.uint(100), Cl.principal(alice), Cl.principal(charlie), Cl.none()],
      alice
    );

    // Burn some tokens
    simnet.callPublicFn(
      "warung-loyalty-token",
      "burn",
      [Cl.uint(50), Cl.principal(bob)],
      bob
    );

    // Check final balances
    const aliceBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(alice)],
      deployer
    );
    expect(aliceBalance.result).toBeOk(Cl.uint(400)); // 500 - 100 transferred

    const bobBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(bob)],
      deployer
    );
    expect(bobBalance.result).toBeOk(Cl.uint(250)); // 300 - 50 burned

    const charlieBalance = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-balance",
      [Cl.principal(charlie)],
      deployer
    );
    expect(charlieBalance.result).toBeOk(Cl.uint(100)); // received from Alice

    // Check total supply
    const totalSupply = simnet.callReadOnlyFn(
      "warung-loyalty-token",
      "get-total-supply",
      [],
      deployer
    );
    expect(totalSupply.result).toBeOk(Cl.uint(750)); // 800 minted - 50 burned
  });
});
