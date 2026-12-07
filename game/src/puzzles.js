// Story-driven puzzle rules, NPC memory-reactive dialogue builders,
// harmonic dial evaluation, and victory progression for "The Salt-Glass Bell".

import { showDialogue } from './dialogue.js';
import { GLYPHS } from './hotspots.js';
import { addItem, hasItem, ITEMS, removeItem } from './inventory.js';

export function areDialsAligned(puzzles) {
  // Solution from Pier Tide-Bell (Wave first) + Orin's Blueprint (Crescent second, Beacon third)
  return puzzles.dials[0] === 0 && puzzles.dials[1] === 1 && puzzles.dials[2] === 2;
}

export function examineInventoryItem(state, itemId) {
  const item = ITEMS[itemId];
  if (!item) return;
  showDialogue(state.dialogue, {
    speaker: 'wren',
    text: `${item.name}: ${item.description}`,
  });
}

function talkToMarisOnPier(state) {
  state.memories.talkedMaris = true;
  const p = state.puzzles;

  const choices = [
    {
      label: 'Ask about the Fog-Bell',
      action: () => {
        showDialogue(
          state.dialogue,
          [
            {
              speaker: 'maris',
              text: 'The Salt-Glass Bell froze before dusk, and the Amber Tern cannot clear the reef without its chime AND the upper beam.',
            },
            {
              speaker: 'maris',
              text: p.tideBoxOpened
                ? 'Good—you unlocked the brass sluice box. Carry that Clarified Oil to Watchmaker Orin inside his loft!'
                : 'Take my Harbor Key from the mooring post, open the Brass Tide-Gate box, and bring Orin the Clarified Oil inside.',
            },
          ],
          talkChoicesForMaris(state),
        );
      },
    },
    {
      label: 'Ask about Orin',
      action: () => {
        showDialogue(
          state.dialogue,
          {
            speaker: 'maris',
            text: state.memories.talkedOrin
              ? 'So Orin already sent you looking? Tell the old crow my sluice key still opens both the pier box and the upper lantern shutter!'
              : "Watchmaker Orin bolted his loft door with the spare escapement gear. He swears sea-rust ruined his lathe until he gets clean harbor oil.",
          },
          talkChoicesForMaris(state),
        );
      },
    },
    { label: 'Leave', action: () => {} },
  ];

  // Maris explicitly remembers what Wren already did on the pier!
  let opener;
  if (p.tideBoxOpened && hasItem(state.inventory, 'clarified_oil')) {
    opener =
      'You unlocked the Tide-Gate and got the Clarified Oil! Orin is waiting up in his Watchmaker’s Loft—those storm clouds are thickening.';
  } else if (state.clues.pierBell && p.keyTaken) {
    opener =
      'I saw you eyeing the Barnacle Tide-Bell and pocketing the Harbor Key. Use that key on the Brass Tide-Gate before Orin locks his shutters!';
  } else if (state.clues.pierBell) {
    opener =
      'Good eye reading the old Tide-Bell notches, Wren. The Harbor Key on the mooring post opens my grandfather’s Brass Tide-Gate box.';
  } else if (p.keyTaken) {
    opener =
      'You’ve got the Harbor Key in hand! Unlock the Brass Tide-Gate box beside me for the oil Orin needs, and inspect the Tide-Bell by the pier end.';
  } else {
    opener =
      'Thank the tides you reached Brinehollow Pier, Wren. The Fog-Bell fell silent at dusk, and Watchmaker Orin won’t part with his spare gear without clean sluice oil.';
  }

  showDialogue(state.dialogue, { speaker: 'maris', text: opener }, choices);
}

function talkChoicesForMaris(state) {
  return [
    {
      label: 'Ask about the Harbor Key',
      action: () => {
        showDialogue(state.dialogue, {
          speaker: 'maris',
          text: 'That clover-warded Harbor Key fits two locks in Brinehollow: the Brass Tide-Gate on this pier and the upper Lantern Room shutter.',
        });
      },
    },
    {
      label: 'Back to pier',
      action: () => {
        if (!state.clues.pierBell) {
          showDialogue(state.dialogue, {
            speaker: 'maris',
            text: 'Before you head indoors, tap or examine that Barnacle Tide-Bell at the pier’s edge—the first chime rune is carved right into its bronze.',
          });
        }
      },
    },
  ];
}

function talkToOrin(state) {
  state.memories.talkedOrin = true;
  const p = state.puzzles;

  if (p.prismTaken) {
    showDialogue(state.dialogue, {
      speaker: 'orin',
      text: 'You’ve my Escapement Gear and the Salt-Glass Prism both! Climb the Belltower Stairs, align Wave, Crescent, and Beacon, and ring her true.',
    });
    return;
  }

  if (p.givenOilToOrin) {
    showDialogue(state.dialogue, {
      speaker: 'orin',
      text: 'The lathe purrs like a kitten! Tap that Resonance Cloche with your 432 Hz Tuning Fork to free the Salt-Glass Prism, and read my Chime Blueprint.',
    });
    return;
  }

  // Orin explicitly remembers Wren's actions back on Harbor Pier!
  const memoryLine = hasItem(state.inventory, 'clarified_oil')
    ? 'Sea-spray on your cloak and Maris’s Clarified Oil in your satchel! Hand that flask over and my spare escapement gear is yours.'
    : state.memories.talkedMaris
      ? 'Maris sent you up from the pier, eh? Tell her I’ll hand over my spare Escapement Gear the moment someone brings Clarified Oil from her Tide-Gate box.'
      : 'Did you slip past Maris on the pier without speaking to her? No matter—my lathe is frozen dry, and only the Clarified Oil inside her pier Tide-Gate will free my spare gear.';

  const choices = [];
  if (hasItem(state.inventory, 'clarified_oil')) {
    choices.push({
      label: 'Give Clarified Oil',
      action: () => giveOilToOrin(state),
    });
  }
  choices.push({
    label: 'Ask about the Belltower',
    action: () => {
      state.clues.blueprint = true;
      showDialogue(state.dialogue, {
        speaker: 'orin',
        text: 'Check my Chime Blueprint on the wall: the pier bell sets Wave first; my storm cadence adds Crescent second and Beacon third.',
      });
    },
  });
  choices.push({ label: 'Step back', action: () => {} });

  showDialogue(state.dialogue, { speaker: 'orin', text: memoryLine }, choices);
}

function giveOilToOrin(state) {
  removeItem(state.inventory, 'clarified_oil');
  state.puzzles.givenOilToOrin = true;
  addItem(state.inventory, 'escapement_gear');
  state.audio.playPickup();
  showDialogue(state.dialogue, [
    {
      speaker: 'orin',
      text: 'Bless that harbor oil! Here—take my precision Brass Gear for the Belltower spindle. And don’t leave without the heart-prism.',
    },
    {
      speaker: 'orin',
      text: 'Strike the glass Resonance Cloche with your 432 Hz Tuning Fork to crack the wax seal, and copy my Chime Blueprint before heading up!',
    },
  ]);
}

function talkToMarisInLantern(state) {
  const p = state.puzzles;
  if (p.beaconLit) {
    showDialogue(state.dialogue, {
      speaker: 'maris',
      text: 'The Salt-Glass Bell rang clear across Brinehollow Bay, Orin’s gear held fast, and our beam guides the Amber Tern home. Well done, Wren!',
    });
    return;
  }

  // Maris recalls every milestone across Pier -> Loft -> Belltower!
  const progressText = p.shutterOpened
    ? 'I heard the Salt-Glass Bell sing from the cliff stair—and you’ve already unlatched the shutter with the Harbor Key! Place the Salt-Glass Prism in the cradle!'
    : 'I heard the Salt-Glass Bell sing clear across Brinehollow Bay, Wren! Orin swore you’d mend his gear. Unlock the Beacon Shutter with the Harbor Key and seat the Prism!';

  showDialogue(state.dialogue, {
    speaker: 'maris',
    text: progressText,
  });
}

export function executeHotspotInteraction(state, hotspot, usedItemId, helpers) {
  const p = state.puzzles;
  const { changeRoom, triggerVictory } = helpers;

  // 1. Harbor Pier interactions
  if (hotspot.id === 'loft_door') {
    state.audio.playClick();
    changeRoom('loft', 'from_pier');
    return;
  }

  if (hotspot.id === 'harbor_key') {
    p.keyTaken = true;
    addItem(state.inventory, 'harbor_key');
    state.audio.playPickup();
    showDialogue(state.dialogue, {
      speaker: 'wren',
      text: 'Picked up the copper Harbor Key! Its clover ward looks cut for old Brinehollow brasswork.',
    });
    return;
  }

  if (hotspot.id === 'mooring_post') {
    showDialogue(state.dialogue, {
      speaker: 'wren',
      text: 'Salt-bleached cedar and tarred hemp rope. The hook where the Harbor Key hung is empty now.',
    });
    return;
  }

  if (hotspot.id === 'tide_box') {
    if (p.tideBoxOpened) {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'The Brass Tide-Gate locker stands open—I already collected the flask of Clarified Oil inside.',
      });
      return;
    }
    if (usedItemId === 'harbor_key') {
      p.tideBoxOpened = true;
      state.inventory.selectedId = null;
      addItem(state.inventory, 'clarified_oil');
      state.audio.playPickup();
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'The clover ward clicks open! Inside rests a brass flask of pure Clarified Oil—just what Watchmaker Orin needs.',
      });
    } else if (usedItemId === 'tuning_fork') {
      state.audio.playTuningFork(false);
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'Tapping the locked brass locker rings dull and solid. It needs a clover-warded key, not resonance.',
      });
    } else {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: "A brine-stained locker stamped 'HARBOR OIL & FLINT'. Its clover keyhole should match the Harbor Key.",
      });
    }
    return;
  }

  if (hotspot.id === 'maris') {
    if (usedItemId === 'harbor_key') {
      showDialogue(state.dialogue, {
        speaker: 'maris',
        text: 'Keep that Harbor Key safe, Wren—it unlocks the Brass Tide-Gate right here and the Lantern Shutter up top.',
      });
    } else if (usedItemId === 'clarified_oil') {
      showDialogue(state.dialogue, {
        speaker: 'maris',
        text: 'Don’t pour it on the pier! Carry that Clarified Oil into Watchmaker Orin’s Loft on the left.',
      });
    } else {
      talkToMarisOnPier(state);
    }
    return;
  }

  if (hotspot.id === 'tide_bell') {
    state.clues.pierBell = true;
    if (usedItemId === 'tuning_fork') {
      state.audio.playTuningFork(false);
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'A salt-damped clang echoes low—and reveals a crisp inscription beneath the rim: "FIRST: WAVE (≈) WAKES THE SHOAL."',
      });
    } else {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'Barnacles crust the harbor tide-bell, yet one etched clue shines clear: "FIRST: WAVE (≈) WAKES THE SHOAL."',
      });
    }
    return;
  }

  // 2. Watchmaker's Loft interactions
  if (hotspot.id === 'pier_door') {
    state.audio.playClick();
    changeRoom('pier', 'from_loft');
    return;
  }

  if (hotspot.id === 'belltower_stairs') {
    state.audio.playClick();
    changeRoom('belltower', 'from_loft');
    return;
  }

  if (hotspot.id === 'orin') {
    if (usedItemId === 'clarified_oil') {
      giveOilToOrin(state);
    } else if (usedItemId === 'tuning_fork') {
      state.audio.playTuningFork(true);
      showDialogue(state.dialogue, {
        speaker: 'orin',
        text: 'Aha, a true 432 Hz fork! Save that ring for my Resonance Cloche once we oil the bench—and for the Salt-Glass Bell upstairs.',
      });
    } else {
      talkToOrin(state);
    }
    return;
  }

  if (hotspot.id === 'cloche') {
    if (p.prismTaken) {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'Only parted wax remains beneath the glass dome; the Salt-Glass Prism is safely in my satchel.',
      });
      return;
    }
    if (usedItemId === 'tuning_fork') {
      if (!p.givenOilToOrin) {
        state.audio.playTuningFork(false);
        showDialogue(state.dialogue, {
          speaker: 'orin',
          text: 'Whoa there, Wren! Don’t crack my cloche until you’ve oiled my lathe with Maris’s Clarified Oil first!',
        });
      } else {
        p.prismTaken = true;
        state.inventory.selectedId = null;
        addItem(state.inventory, 'salt_prism');
        state.audio.playTuningFork(true);
        state.audio.playPickup();
        showDialogue(state.dialogue, {
          speaker: 'wren',
          text: 'The 432 Hz note hums through the crystal dome, parting the wax seal cleanly! Collected the Salt-Glass Prism.',
        });
      }
    } else {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'A faceted turquoise Salt-Glass Prism rests under a sealed dome marked "432 Hz RESONANCE". My Tuning Fork could part this seal.',
      });
    }
    return;
  }

  if (hotspot.id === 'blueprint') {
    state.clues.blueprint = true;
    state.audio.playClick();
    showDialogue(state.dialogue, {
      speaker: 'wren',
      text: "Orin's storm blueprint reads: \"After the pier's Wave (≈), set Drum II to Crescent (☾) and Drum III to Beacon (✦), then strike at 432 Hz.\"",
    });
    return;
  }

  // 3. Belltower Mechanism interactions
  if (hotspot.id === 'loft_stairs') {
    state.audio.playClick();
    changeRoom('loft', 'from_belltower');
    return;
  }

  if (hotspot.id === 'escapement_socket') {
    if (p.escapementFitted) {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'Orin’s twelve-tooth Brass Gear turns smoothly in the bronze housing, driving the counterweight chain.',
      });
      return;
    }
    if (usedItemId === 'escapement_gear') {
      p.escapementFitted = true;
      removeItem(state.inventory, 'escapement_gear');
      state.audio.playDialTurn();
      state.audio.playPickup();
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'The Brass Gear clicks cleanly onto the spindle! Now align the three harmonic drums to Wave · Crescent · Beacon and strike the bell.',
      });
    } else {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'An empty bronze spindle missing its twelve-tooth escapement gear. Orin keeps a spare down in his Loft.',
      });
    }
    return;
  }

  if (hotspot.id.startsWith('drum_')) {
    const idx = Number(hotspot.id.split('_')[1]);
    p.dials[idx] = (p.dials[idx] + 1) % GLYPHS.length;
    state.audio.playDialTurn();
    const g = GLYPHS[p.dials[idx]];
    const aligned = areDialsAligned(p);
    showDialogue(state.dialogue, {
      speaker: 'wren',
      text: aligned && p.escapementFitted
        ? `Drum ${idx + 1} locks onto ${g.name} (${g.symbol})! All three drums align—strike the Salt-Glass Bell with the Tuning Fork!`
        : `Rotated Drum ${idx + 1} to ${g.name} (${g.symbol}). Current cadence: ${GLYPHS[p.dials[0]].symbol} · ${GLYPHS[p.dials[1]].symbol} · ${GLYPHS[p.dials[2]].symbol}.`,
    });
    return;
  }

  if (hotspot.id === 'salt_bell') {
    if (p.bellRung) {
      state.audio.playBellChord();
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'The great Salt-Glass Bell hums in golden resonance, and the upper Lantern Room hatch stands wide open.',
      });
      return;
    }
    if (usedItemId === 'tuning_fork') {
      if (!p.escapementFitted) {
        state.audio.playTuningFork(false);
        showDialogue(state.dialogue, {
          speaker: 'wren',
          text: 'The bell shudders softly, clamped tight. It won’t sing until a Brass Gear turns the escapement spindle.',
        });
      } else if (!areDialsAligned(p)) {
        state.audio.playTuningFork(false);
        showDialogue(state.dialogue, {
          speaker: 'wren',
          text: 'The clapper catches mid-swing! Check the pier bell & Orin’s blueprint: the drums must read Wave (≈) · Crescent (☾) · Beacon (✦).',
        });
      } else {
        p.bellRung = true;
        state.memories.bellRung = true;
        state.inventory.selectedId = null;
        state.audio.playBellChord();
        showDialogue(state.dialogue, [
          {
            speaker: 'wren',
            text: 'A pure golden chord rolls out over Brinehollow Bay! Counterweights drop and the iron Lantern Hatch clicks open above!',
          },
        ]);
      }
    } else {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: p.escapementFitted && areDialsAligned(p)
          ? 'The escapement turns and the drums align (≈ · ☾ · ✦). Strike the Salt-Glass Bell with your 432 Hz Tuning Fork!'
          : 'The muted Salt-Glass Bell awaits a working escapement gear, the three harmonic drums (≈ · ☾ · ✦), and a 432 Hz strike.',
      });
    }
    return;
  }

  if (hotspot.id === 'lantern_hatch') {
    if (!p.bellRung) {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'A heavy counterweight bolt holds the Lantern Hatch shut. Only ringing the Salt-Glass Bell will trip its release.',
      });
      return;
    }
    state.audio.playClick();
    changeRoom('lantern', 'from_belltower');
    return;
  }

  // 4. Lighthouse Lantern Room interactions
  if (hotspot.id === 'belltower_hatch') {
    state.audio.playClick();
    changeRoom('belltower', 'from_lantern');
    return;
  }

  if (hotspot.id === 'maris_lantern') {
    talkToMarisInLantern(state);
    return;
  }

  if (hotspot.id === 'signal_scope') {
    showDialogue(state.dialogue, {
      speaker: 'wren',
      text: p.beaconLit
        ? 'Through the brass lens, the Amber Tern answers with twin mast lanterns as she glides safely past the reef!'
        : 'Out past the foaming shoal, the schooner Amber Tern rides the swell, waiting for the Salt-Glass Lighthouse beam.',
    });
    return;
  }

  if (hotspot.id === 'fresnel_beacon') {
    if (p.beaconLit) {
      showDialogue(state.dialogue, {
        speaker: 'maris',
        text: 'The Salt-Glass Prism blazes bright across the channel! Not even an equinox gale can darken Brinehollow Point tonight.',
      });
      return;
    }
    if (!p.shutterOpened) {
      if (usedItemId === 'harbor_key') {
        p.shutterOpened = true;
        state.inventory.selectedId = null;
        state.audio.playDialTurn();
        showDialogue(state.dialogue, {
          speaker: 'wren',
          text: 'The Harbor Key turns the storm shutter lock! The central Fresnel cradle is open and ready for the Salt-Glass Prism.',
        });
      } else if (usedItemId === 'salt_prism') {
        showDialogue(state.dialogue, {
          speaker: 'wren',
          text: 'The bronze storm shutter is bolted shut! Remember Maris’s clue: the Harbor Key opens the Lantern Shutter too.',
        });
      } else {
        showDialogue(state.dialogue, {
          speaker: 'wren',
          text: 'A storm-locked brass shutter protects the Fresnel cradle. Its clover ward matches the Harbor Key.',
        });
      }
      return;
    }
    if (usedItemId === 'salt_prism') {
      p.beaconLit = true;
      removeItem(state.inventory, 'salt_prism');
      state.audio.playBeaconFinale();
      triggerVictory();
    } else {
      showDialogue(state.dialogue, {
        speaker: 'wren',
        text: 'The open Fresnel rings glow faintly, awaiting the Salt-Glass Prism from Orin’s workshop.',
      });
    }
  }
}
