export type RecoveryCategory = {
  slug: string; request: string; name: string; card: string; description: string; intro: string;
  image: string | null; imageAlt: string; symptoms: string[]; evaluation: string[];
  limits: string; protect: string; related: string; refs: { label: string; href: string }[];
};

export const RECOVERY_CATEGORIES: readonly RecoveryCategory[] = [
  {
    "slug": "iphone",
    "request": "iphone-data-recovery",
    "name": "iPhone data recovery",
    "card": "iPhone",
    "description": "Recover important photos, messages, contacts and files from eligible iPhones that will not start, charge, or allow normal access.",
    "intro": "Your iPhone may stop working even when its stored data is still intact. Our goal is to assess how to restore authorized access without unnecessarily replacing or erasing the original device.",
    "image": "/images/repair-photos/phone-disassembly.webp",
    "imageAlt": "An opened smartphone and precision electronics tools",
    "symptoms": [
      "No power or black screen",
      "Boot loops or startup failures",
      "Liquid or impact damage",
      "Charging circuit or connector faults",
      "Broken display preventing access"
    ],
    "evaluation": [
      "Assess power, display and charging symptoms before attempting a recovery path.",
      "Evaluate whether the original logic board can be stabilized or repaired sufficiently to allow an authorized backup.",
      "Confirm which files are recoverable and how they can be transferred, subject to the device model and access credentials."
    ],
    "limits": "Apple devices use hardware-backed encryption. A working memory chip by itself does not guarantee access; original functional security hardware and the owner’s credentials may be required. We do not advertise passcode bypass or guaranteed recovery after a factory reset.",
    "protect": "Do not restore, erase or reset the phone. If it has been wet, damaged, or unusually hot, stop using or charging it and contact us first.",
    "related": "/repair-bench/dead-phone-data-recovery",
    "refs": [
      {
        "label": "Apple Platform Security: encryption and data protection",
        "href": "https://support.apple.com/guide/security-pdf/encryption-and-data-protection-overview-sece3bee0835/web"
      },
      {
        "label": "Apple Support: unresponsive iPhone",
        "href": "https://support.apple.com/en-us/116940"
      },
      {
        "label": "Apple Support: liquid-detection alerts",
        "href": "https://support.apple.com/en-gb/102643"
      }
    ]
  },
  {
    "slug": "android",
    "request": "android-data-recovery",
    "name": "Samsung & Android data recovery",
    "card": "Samsung & Android",
    "description": "Assessment for Samsung Galaxy, Google Pixel and other eligible Android devices with power, display, boot or board-level faults.",
    "intro": "A broken Android phone does not automatically mean you have lost your photos or business files. Tell us what happened, the specific model and what information matters most so we can evaluate a data-first approach.",
    "image": "/images/repair-photos/phone-disassembly.webp",
    "imageAlt": "Smartphone internals on a work surface",
    "symptoms": [
      "Samsung Galaxy or other Android phone won’t boot",
      "No display or unresponsive screen",
      "Water exposure or drop damage",
      "Unstable charging or power",
      "Files inaccessible on an otherwise working device"
    ],
    "evaluation": [
      "Identify the exact manufacturer, model and symptoms; recovery options vary between devices.",
      "Check whether a display, power or board fault prevents normal authorized access.",
      "Assess an owner-authorized backup or file transfer once access can be restored."
    ],
    "limits": "Many modern Android devices encrypt credential-protected data. The owner’s correct PIN, pattern or password and functional hardware may be needed after repair. An unbacked-up reset can permanently eliminate access; no unlocking or encryption bypass is promised.",
    "protect": "Avoid factory resets, firmware flashing or bootloader changes when the data matters. Stop charging if there is liquid exposure, battery damage or unusual heat.",
    "related": "/repair-bench/dead-phone-data-recovery",
    "refs": [
      {
        "label": "Android Open Source Project: file-based encryption",
        "href": "https://source.android.com/docs/security/features/encryption/file-based"
      }
    ]
  },
  {
    "slug": "tablet",
    "request": "tablet-data-recovery",
    "name": "iPad & tablet data recovery",
    "card": "iPad & tablets",
    "description": "Data-first assessment for eligible iPads and Android tablets affected by a broken display, charging fault, liquid damage or no power.",
    "intro": "Tablets often hold family photos, school work, business records or creative projects. We evaluate access to the original device and storage, prioritizing the files rather than an unnecessary device replacement.",
    "image": null,
    "imageAlt": "",
    "symptoms": [
      "iPad or tablet won’t power on",
      "Cracked display or failed touch",
      "Charging port or power circuit fault",
      "Liquid exposure",
      "Device won’t complete startup"
    ],
    "evaluation": [
      "Identify the model, whether it responds to power, and whether a recent backup exists.",
      "Assess the screen, charging path or logic board as appropriate to restore authorized access to the original device.",
      "Review which documents and media can be transferred once a feasible recovery path is identified."
    ],
    "limits": "Recovery depends on the tablet’s storage, encryption, board condition and available authorization. Files synchronized to an accessible account may already exist in a backup; files stored only inside an individual app may have additional limitations.",
    "protect": "Do not reset the tablet or attempt software restoration before checking recovery options. Avoid charging a wet, swollen or damaged device.",
    "related": "/repair-bench/dead-phone-data-recovery",
    "refs": [
      {
        "label": "Apple Platform Security: passcodes and passwords",
        "href": "https://support.apple.com/guide/security/passcodes-and-passwords-sec20230a10d/web"
      }
    ]
  },
  {
    "slug": "hard-drive",
    "request": "hard-drive-data-recovery",
    "name": "Hard drive & external drive data recovery",
    "card": "Hard drives & external HDDs",
    "description": "Evaluate unreadable desktop, laptop and external hard drives, including connection problems and suspected physical failures.",
    "intro": "When a spinning hard drive stops responding, the priority is protecting the data from further damage. We assess whether the problem is logical, electronic or mechanical before discussing the appropriate next step.",
    "image": "/images/repair-photos/hard-drive-components.webp",
    "imageAlt": "Illustrative view of an opened hard disk showing its platters",
    "symptoms": [
      "External drive is not recognized",
      "Drive disconnects repeatedly",
      "Unreadable folders or partitions",
      "Format or initialization prompt",
      "Unusual clicking, grinding or clunking"
    ],
    "evaluation": [
      "Review the drive model, failure history, noises and importance of the files.",
      "Identify eligible connection, enclosure, logical or electronic faults and whether the media can be read without making the problem worse.",
      "A severe mechanical failure may require specialist evaluation or referral; we discuss the appropriate recovery path and costs before work."
    ],
    "limits": "Physical damage to internal platters or heads may require a specialist recovery lab. We evaluate and discuss referral if necessary. No recovery success rate or fixed price is guaranteed for these cases.",
    "protect": "If a drive is grinding or repeatedly clicking abnormally, stop powering it on. Do not open it, freeze it, format it or run repair software that writes to the original drive.",
    "related": "/repair-bench/failing-hard-drive",
    "refs": [
      {
        "label": "Seagate: identifying hard-drive sounds",
        "href": "https://www.seagate.com/support/kb/identifying-hard-drive-sounds-and-determining-what-they-mean/"
      }
    ]
  },
  {
    "slug": "ssd",
    "request": "ssd-data-recovery",
    "name": "SSD & solid-state drive data recovery",
    "card": "SSDs & NVMe drives",
    "description": "Data recovery evaluation for eligible SATA SSDs, NVMe storage, external SSDs and laptop solid-state storage.",
    "intro": "Solid-state drives fail differently from spinning disks. A drive that suddenly disappears, reports the wrong capacity or will not boot requires a data-first assessment before any repair or erase operation.",
    "image": null,
    "imageAlt": "",
    "symptoms": [
      "SSD suddenly not detected",
      "Computer will not boot from the SSD",
      "Files or partitions inaccessible",
      "Intermittent connection or read errors",
      "External SSD stops responding"
    ],
    "evaluation": [
      "Identify the SSD model, interface, symptoms and whether encryption is enabled.",
      "Assess whether the drive or connection can be safely stabilized and whether readable data can be copied to separate storage.",
      "If controller, firmware, NAND or encryption issues are suspected, determine whether the case is eligible for recovery or needs specialty evaluation."
    ],
    "limits": "Flash translation, encryption and device-specific controller behavior can limit recovery. Deleted or trimmed data and overwritten files may be unrecoverable. A failing SSD cannot be handled exactly like a conventional hard disk.",
    "protect": "Avoid initializing, formatting, reinstalling an operating system, or running write-intensive repairs on the source drive. Do not keep reconnecting a drive that repeatedly fails.",
    "related": "/repair-bench/failing-hard-drive",
    "refs": []
  },
  {
    "slug": "usb-memory-card",
    "request": "usb-sd-data-recovery",
    "name": "USB flash drive & memory card data recovery",
    "card": "USB drives & SD cards",
    "description": "Recovery assessment for eligible removable flash drives, SD and microSD cards used for photos, videos and documents.",
    "intro": "A camera card asking to be formatted or a USB drive that won’t open can put important work at risk. Stop using the storage and let us assess its condition before trying to repair or copy files.",
    "image": null,
    "imageAlt": "",
    "symptoms": [
      "Memory card asks to format",
      "USB stick is not recognized",
      "Files or image folders are corrupted",
      "Connector damage on a flash drive",
      "Accidental deletion or formatting"
    ],
    "evaluation": [
      "Determine whether the problem is in the reader, connector, file system, controller or flash memory.",
      "Evaluate whether the source can be safely read and data copied to separate media.",
      "Review recovery feasibility and quote any specialized work before proceeding."
    ],
    "limits": "Recovery depends on the original media, available readable data, and whether content was overwritten, trimmed, encrypted or physically damaged. Not every small flash device can be repaired.",
    "protect": "Remove the media from use. Do not save more photos or files to it, accept formatting prompts, or attempt soldering an integrated flash device yourself.",
    "related": "/repair-bench/failing-hard-drive",
    "refs": []
  },
  {
    "slug": "severe-damage",
    "request": "severe-damage-data-recovery",
    "name": "Liquid-damaged & dead device data recovery",
    "card": "Severe damage & board faults",
    "description": "Advanced data-first assessment for devices with liquid exposure, impact damage, power faults and prior unsuccessful repairs.",
    "intro": "If the device itself is less important than the files, tell us upfront. Board-level evaluation can sometimes restore enough functionality for an authorized transfer when conventional parts replacement would not address the underlying fault.",
    "image": "/images/repair-photos/circuit-board-microsoldering.webp",
    "imageAlt": "Precision soldering tools and an exposed circuit board",
    "symptoms": [
      "Phone or tablet stopped working after liquid exposure",
      "Damaged logic board or charging circuit",
      "Dead device after a drop or previous repair",
      "Intermittent boot or unexpected shutdown",
      "Original data matters more than the device"
    ],
    "evaluation": [
      "Document the damage and prior work, and identify any safety or battery concerns.",
      "Assess original data-bearing hardware and relevant power or board faults before choosing a recovery path.",
      "Where recovery-focused board repair is feasible, review a quote and the planned method of returning recoverable files."
    ],
    "limits": "Corrosion, damaged storage, embedded security components, lost credentials and severe physical damage can make recovery impossible. Repairing enough functionality for extraction is not the same as assuring a permanently reliable device.",
    "protect": "Stop charging or trying to boot a wet or physically damaged device. Avoid heat, rice, resets and unnecessary repairs; tell us about previous attempts before shipping.",
    "related": "/repair-bench/board-short-diagnostics",
    "refs": [
      {
        "label": "Apple Support: liquid detection and safe handling",
        "href": "https://support.apple.com/en-gb/102643"
      }
    ]
  }
];

export function getRecoveryCategory(slug: string) {
  return RECOVERY_CATEGORIES.find(item => item.slug === slug);
}

export const RECOVERY_PRICE = {
  display: "$500 + storage",
  description: "Standard rate for eligible recoveries. The destination storage medium is additional; complex cases, shipping and any applicable fees are quoted separately before authorization.",
  faq: "Our standard rate is $500 plus the storage medium for eligible recoveries. More complex cases are quoted separately. We confirm eligibility, destination storage, applicable fees and final pricing before you authorize work.",
} as const;

export const RECOVERY_PROCESS = [
  { title: "Tell us what happened", body: "Choose your device type and describe the symptoms, previous work and the types of files you need. Do not send passwords, actual files or sensitive details." },
  { title: "Local drop-off or mail-in", body: "Bring your device to our Emporia, Kansas shop or request shipping instructions. Wait for confirmation before mailing anything." },
  { title: "Evaluation and quote", body: "We determine whether recovery is realistic and explain the proposed approach, estimated timing, storage requirements and any fees before authorization." },
  { title: "Recovery and return", body: "After approval, we attempt the agreed recovery path. We review the recoverable files and discuss return of your device and the agreed destination media." },
] as const;

export const RECOVERY_CENTER_FAQS = [
  { question: "How much does data recovery cost?", answer: RECOVERY_PRICE.faq },
  { question: "Can you recover data from a dead or water-damaged phone?", answer: "Sometimes. We assess storage, power and board condition and whether normal authorized access can be restored. Encryption, corrosion and loss of credentials can make recovery impossible." },
  { question: "Do you guarantee all my files will be recovered?", answer: "No. Outcome depends on media condition, encryption, overwriting, prior repair attempts and the specific device. We explain the realistic recovery options after evaluation." },
  { question: "Do you need my PIN or password?", answer: "Some recoveries require the authorized owner’s access credentials. Never enter passwords, passcodes or account details in a website form, email or package. We will discuss appropriate access arrangements separately. We do not bypass encryption or remove passcodes." },
  { question: "What do I receive if recovery is possible?", answer: "We discuss which types of files can be returned in a readable format, the destination storage and any limitations. The agreed storage is additional. Device repair is not automatically included in a data-recovery quote." },
  { question: "Can I mail in my device from another state?", answer: "Yes, for eligible devices. Request a mail-in recovery and wait for device-specific shipping instructions. Shipping time, costs and eligibility vary." },
  { question: "What if my hard drive has mechanical damage?", answer: "A mechanically damaged drive may require a specialized recovery lab. Stop using it, and let us evaluate whether specialist referral is appropriate before shipping or powering it on." },
  { question: "How long does recovery take?", answer: "Timing varies significantly with condition, media size, parts and the type of recovery. We estimate timing after evaluation rather than promising a universal turnaround." },
] as const;
