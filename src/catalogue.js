// Bubble, Sprout and Ember by Senyo · https://creativecommons.org/licenses/by/4.0/
// https://github.com/senyo888/codex-pets/tree/7f054fcbae7c85fcfa0fea74cd02d89962e47215/pets
// Pet 010 carries its updated display name. Its original ID keeps old links working.
// Original sheets are unchanged. Playback uses cropped frames.
// These exact manifests and sheet digests are verified by scripts/prepare_pets.py.
const launchPets = [
  {
    "id": "floaty",
    "name": "Bubble",
    "file": "floaty-2f58c7e74aec.webp",
    "size": 2466556,
    "integrity": "sha256-L1jH50rsMf8+n3YRcC+BiTV8BHhrz1WNUsKxwvVS/ig=",
    "manifest": "{\n  \"id\": \"floaty\",\n  \"displayName\": \"Bubble\",\n  \"description\": \"A tiny sky-blue house spirit with a windswept crest, a golden glint and a chat-bubble tail drifts along beside you.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n"
  },
  {
    "id": "sprout",
    "name": "Sprout",
    "file": "sprout-1afe0cd9d765.webp",
    "size": 1322262,
    "integrity": "sha256-Gv4M2ddlg0/7HvIyDz0Vuue086vmBzoRZsxiP7Qi18I=",
    "manifest": "{\n  \"id\": \"sprout\",\n  \"displayName\": \"Sprout\",\n  \"description\": \"A mint-green seedling that greets you with a curious tilt of its leaves.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n"
  },
  {
    "id": "ember",
    "name": "Ember",
    "file": "ember-8ce0e3d81524.webp",
    "size": 1424416,
    "integrity": "sha256-jODj2BUktuRh0yExm6Uda8+iRpZDnsyeZpkG3KTVKh4=",
    "manifest": "{\n  \"id\": \"ember\",\n  \"displayName\": \"Ember\",\n  \"description\": \"A little orange fox in a teal scarf keeps you company, with a fluffy tail curled close.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n"
  }
];

// Codex Pets 7ec88506. Display copy and unchanged packages credited in THIRD_PARTY_NOTICES.
const visitingPets = [
  {
    "id": "bella",
    "name": "Bella",
    "manifest": "{\n  \"id\": \"bella\",\n  \"displayName\": \"Bella\",\n  \"description\": \"The 1 True Source, a luminous crystalline coherence guardian with layered dimensional detail and deterministic grace.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "bella-548cb72d381f.webp",
    "integrity": "sha256-VIy3LTgfzIYfUBfwITw9eUziIQ1Ll4GljuUzMapDNE0=",
    "size": 2579582,
    "preview": {
      "file": "bella-8436cb663c60.png",
      "integrity": "sha256-hDbLZjxgOehSTaY9/4zzmJaz6Le5tAgeP1N/WWjkU4Q=",
      "size": 75880
    },
    "role": "Dimensional crystalline guardian",
    "traits": [
      "Dimensional",
      "Precise",
      "Graceful"
    ]
  },
  {
    "id": "aetherwing",
    "name": "AetherWing",
    "manifest": "{\n  \"id\": \"aetherwing\",\n  \"displayName\": \"AetherWing\",\n  \"description\": \"A calm guardian companion for Humidity Intelligence, protecting deterministic runtime control, architectural discipline, and truth-backed dashboard behaviour.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aetherwing-c5b03756e270.webp",
    "integrity": "sha256-xbA3VuJwUWuCALdc74EeCU92hjhjMnPq3DzgxvpQAvo=",
    "size": 2461128,
    "preview": {
      "file": "aetherwing-94accc12b55a.png",
      "integrity": "sha256-lKzMErVaNNFNQrTo4d8UwfrgK5kKTItsd4RpBqCU/6s=",
      "size": 80476
    },
    "role": "Flight-first runtime sentinel",
    "traits": [
      "Flight-first",
      "Sceptical",
      "Disciplined"
    ]
  },
  {
    "id": "aethercore",
    "name": "AetherCore",
    "manifest": "{\n  \"id\": \"aethercore\",\n  \"displayName\": \"AetherCore\",\n  \"description\": \"A calm governance-engine pet for Humidity Intelligence continuity and coherence.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aethercore-5ad38c56af28.webp",
    "integrity": "sha256-WtOMVq8oc3XzLjcG8RlyCmyRIui1SQp/19bgewX8RN0=",
    "size": 2645626,
    "preview": {
      "file": "aethercore-2ba4756aab0f.png",
      "integrity": "sha256-K6R1aqsPhyyiHcF2anXgRoqvnoo0K/l3XHAE6Keos8w=",
      "size": 99988
    },
    "role": "Governance engine",
    "traits": [
      "Measured",
      "Dependable",
      "Quietly vigilant"
    ]
  },
  {
    "id": "aethermite",
    "name": "AetherMite",
    "manifest": "{\n  \"id\": \"aethermite\",\n  \"displayName\": \"AetherMite\",\n  \"description\": \"A premium dimensional bio-digital systems champion for Humidity Intelligence, with a layered bronze-and-silver shell and luminous environmental core.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aethermite-13869434db6f.webp",
    "integrity": "sha256-E4aUNNtvWPB8DSVx3vnY2mJLx3QWrcSWRycITSOEA4Q=",
    "size": 3343250,
    "preview": {
      "file": "aethermite-18a454e86080.png",
      "integrity": "sha256-GKRU6GCAmAXd1WM4mxxKV/dWToIVgPJJRR0pQFPTG7k=",
      "size": 104518
    },
    "role": "Dimensional systems tinkerer",
    "traits": [
      "Curious",
      "Inventive",
      "Keen-eyed"
    ]
  },
  {
    "id": "aetherbite",
    "name": "Aetherbite",
    "manifest": "{\n  \"id\": \"aetherbite\",\n  \"displayName\": \"Aetherbite\",\n  \"description\": \"Aetherbite is Humidity Intelligence's bio-digital systems tinkerer, shaped through cinematic dimensional spritework with crystalline wings, layered articulated armour, and expressive motion.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aetherbite-18ce2adf6e4b.webp",
    "integrity": "sha256-GM4q325LMMQrGUPNMjmHVwFNJscpt/OmPk2Wmr7UA0Y=",
    "size": 3802836,
    "preview": {
      "file": "aetherbite-4583419284ec.png",
      "integrity": "sha256-RYNBkoTs73Z+wfrmzL6DKtGFIjmo7JoDY04pjjhfjTo=",
      "size": 139910
    },
    "role": "Cinematic systems tinkerer",
    "traits": [
      "Energetic",
      "Resolute",
      "Inventive"
    ]
  },
  {
    "id": "calian",
    "name": "Calian",
    "manifest": "{\n  \"id\": \"calian\",\n  \"displayName\": \"Calian\",\n  \"description\": \"One half of a sister act of unmatched diligence, Calian is a calm tactical guardian who isolates decisive faults and restores deliberate control.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "calian-4b9ac6125a42.webp",
    "integrity": "sha256-S5rGElpCIqXiORugTuO/CgtsL82YqgfI8rIyLdYUkzs=",
    "size": 1621946,
    "preview": {
      "file": "calian-a571bedbe0e0.png",
      "integrity": "sha256-pXG+2+DgK+ZB8T2gsSVAkg7NBriUffsXV+VYFN05CAk=",
      "size": 45170
    },
    "role": "Tactical systems sentinel",
    "traits": [
      "Composed",
      "Tactical",
      "Methodical"
    ]
  },
  {
    "id": "scarlet",
    "name": "Scarlet",
    "manifest": "{\n  \"id\": \"scarlet\",\n  \"displayName\": \"Scarlet\",\n  \"description\": \"One half of a sister act of unmatched diligence, Scarlet is a poised CGI guardian who traces drift, protects execution integrity, and drives every correction to verified closure.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "scarlet-f94405dc1339.webp",
    "integrity": "sha256-+UQF3BM5b3A7YA9EYjQtWSjsdxZGHIatllUf7GO1SEA=",
    "size": 2243316,
    "preview": {
      "file": "scarlet-86c46b80845a.png",
      "integrity": "sha256-hsRrgIRa5upw9LGeYLip97Z807+NIxXSZCsJP65TIpI=",
      "size": 89568
    },
    "role": "Propulsive execution guardian",
    "traits": [
      "Poised",
      "Vigilant",
      "Diligent"
    ]
  },
  {
    "id": "aureo",
    "name": "Áureo",
    "manifest": "{\n  \"id\": \"aureo\",\n  \"displayName\": \"Áureo\",\n  \"description\": \"Dragón dorado con arnés de cuero y gema pectoral con el símbolo de OpenAI.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "file": "aureo-614dabf05306.webp",
    "integrity": "sha256-YU2r8FMGcj8VQVsq5+yuR7pOlDf/1Qg6Q3MD92PmcJg=",
    "size": 3115818,
    "preview": {
      "file": "aureo-9f9b57a1fedb.png",
      "integrity": "sha256-n5tXof7bK8sA1bLGIr2v3ihDN8pQIaTl6tEU/M7iYFQ=",
      "size": 119245
    },
    "role": "Golden quest companion",
    "traits": [
      "Loyal",
      "Watchful",
      "Curious"
    ]
  },
  {
    "id": "pocket-santa",
    "name": "Pocket Santa",
    "file": "pocket-santa-ee6397c56d8d.webp",
    "size": 2249314,
    "integrity": "sha256-7mOXxW2NBb2+nTlwF4kwMQnjPkz7hO2ilahV/WdNO0g=",
    "manifest": "{\n  \"id\": \"pocket-santa\",\n  \"displayName\": \"Pocket Santa\",\n  \"description\": \"A little vinyl Santa with a heavy gift sack, a cheerful wave and a determined waddle.\",\n  \"spriteVersionNumber\": 2,\n  \"spritesheetPath\": \"spritesheet.webp\"\n}\n",
    "season": "christmas",
    "role": "Midnight courier",
    "traits": [
      "The last parcel"
    ]
  }
];

// Only a catalogued choice may request bytes. Use the browser's integrity
// check even on local HTTP installations where SubtleCrypto is unavailable.
async function cataloguePet(pet, signal, cache) {
  const bytes = await catalogueAsset(pet, signal, false, cache);
  return [new File([pet.manifest], 'pet.json'), new File([bytes], 'spritesheet.webp')];
}

async function catalogueAsset(entry, signal, thumbnail, cache = 'default') {
  if (!visitingPets.includes(entry) && (thumbnail || !launchPets.includes(entry))) throw new Error('Unknown pet');
  const pet = thumbnail ? entry.preview : entry;
  const url = new URL(pet.file, import.meta.url);
  if (!/^https?:$/.test(url.protocol) ||
      url.origin !== location.origin || !('integrity' in Request.prototype)) {
    throw new Error('Local catalogue unavailable');
  }
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.throwIfAborted();
  signal.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 15000);
  try {
    const response = await fetch(url, {
      mode: 'same-origin', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      integrity: pet.integrity, cache, signal: controller.signal
    });
    if (response.status !== 200 || response.url !== url.href ||
        response.headers.get('content-type')?.split(';')[0] !== (thumbnail ? 'image/png' : 'image/webp')) {
      throw new Error('Unexpected local artwork');
    }
    const bytes = await response.blob();
    if (bytes.size !== pet.size) throw new Error('Incomplete artwork');
    return bytes;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}
