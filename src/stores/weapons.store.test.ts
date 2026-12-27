import { beforeEach, describe, expect, it } from "vitest";
import { createDefaultWeaponsState, useWeaponsStore } from "./weapons.store";

describe("weapons store (parts & auto-completion sync)", () => {
  const weaponId = "secondary:epitaph";
  const allParts = ["blueprint", "barrel", "receiver"];

  beforeEach(() => {
    useWeaponsStore.setState(createDefaultWeaponsState());
  });

  it("marks individual parts and auto-completes the weapon when all parts are obtained", () => {
    const store = useWeaponsStore.getState();

    store.toggleWeaponPart(weaponId, "blueprint", allParts);
    store.toggleWeaponPart(weaponId, "barrel", allParts);

    expect(useWeaponsStore.getState().progress[weaponId]).toEqual({
      completed: false,
      ownedParts: ["blueprint", "barrel"],
    });

    // Obtaining the last remaining part auto-completes the weapon
    useWeaponsStore.getState().toggleWeaponPart(weaponId, "receiver", allParts);
    expect(useWeaponsStore.getState().progress[weaponId]).toEqual({
      completed: true,
      ownedParts: ["blueprint", "barrel", "receiver"],
    });

    // Unchecking a part afterwards reverts completed to false cleanly
    useWeaponsStore.getState().toggleWeaponPart(weaponId, "barrel", allParts);
    expect(useWeaponsStore.getState().progress[weaponId]).toEqual({
      completed: false,
      ownedParts: ["blueprint", "receiver"],
    });
  });

  it("marks or clears the entire weapon in 1 click via toggleWeaponCompleted", () => {
    useWeaponsStore.getState().toggleWeaponCompleted(weaponId, allParts);
    expect(useWeaponsStore.getState().progress[weaponId]).toEqual({
      completed: true,
      ownedParts: allParts,
    });

    useWeaponsStore.getState().toggleWeaponCompleted(weaponId, allParts);
    expect(useWeaponsStore.getState().progress[weaponId]).toBeUndefined();
  });
});
