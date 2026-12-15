export type BenchPhoto = {
  url: string; width: number; height: number; alt: string; caption: string;
  creator: string; source: string; license: string; licenseUrl: string;
};
export type BenchBreakdown = {
  slug: string; category: string; title: string; summary: string; photo: BenchPhoto;
  scenario: string; assessment: string[]; options: string[]; advice: string;
  service: string; request: string; guide: { label: string; href: string };
  references: { label: string; url: string }[];
};
export const BENCH_BREAKDOWNS: readonly BenchBreakdown[] = [
  {
    "slug": "ps5-no-picture",
    "category": "Console repair",
    "title": "PS5 powers on, but the TV says no signal",
    "summary": "A no-picture fault can be a damaged HDMI port—or something deeper in the video circuit. Here’s how a repair assessment narrows it down.",
    "photo": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/9/95/Sony_PlayStation_5_motherboard.jpg",
      "width": 1170,
      "height": 1024,
      "alt": "Exposed PlayStation 5 motherboard",
      "caption": "A PlayStation 5 motherboard used to illustrate the hardware involved; no damage or repair outcome is shown.",
      "creator": "Fritzchens Fritz",
      "source": "https://commons.wikimedia.org/wiki/File:Sony_PlayStation_5_motherboard.jpg",
      "license": "CC0 1.0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    },
    "scenario": "A console turns on, the power indicator settles to white, and the television reports no signal even after a different cable and display input are tried. There may or may not be visible damage to the HDMI connector.",
    "assessment": [
      "First rule out the display setup, cable and other equipment between the console and the TV.",
      "Inspect the connector for physical damage, looseness or debris. A damaged port may have broken solder joints, pins or board pads.",
      "If the connection looks intact, the issue could be elsewhere in the HDMI signal path. A board-level assessment helps determine whether port replacement alone would solve the fault."
    ],
    "options": [
      "Replace a physically damaged connector if the surrounding board and pads are suitable for repair.",
      "Assess and repair damaged connections or other relevant circuitry if the diagnostics identify those faults.",
      "Verify video output and the connector’s condition after eligible work. A successful result depends on the underlying fault, not just the connector."
    ],
    "advice": "Try a known-working HDMI cable and another input. If the port is loose or damaged, stop forcing cables into it. Don’t attempt repeated connector swaps without inspecting the board.",
    "service": "/console-repair",
    "request": "ps5-hdmi-repair",
    "guide": {
      "label": "HDMI port vs. encoder failure",
      "href": "/knowledge/hdmi-port-vs-hdmi-encoder-failure"
    },
    "references": [
      {
        "label": "PlayStation Support — picture and sound troubleshooting",
        "url": "https://www.playstation.com/en-us/support/hardware/ps5-picture-sound-issues/"
      }
    ]
  },
  {
    "slug": "damaged-connector-and-pads",
    "category": "Microsoldering",
    "title": "When a broken connector takes board pads with it",
    "summary": "A torn port is sometimes more than a simple replacement. Learn why pad condition, traces and careful testing matter.",
    "photo": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/e/ef/HDMI_Connector_port_-_electronics_and_soldering.JPG",
      "width": 2188,
      "height": 1286,
      "alt": "Close-up of a replacement HDMI connector and its contact pins",
      "caption": "A separate replacement HDMI connector, shown as an educational illustration of fine connections.",
      "creator": "Jdbcomputing",
      "source": "https://commons.wikimedia.org/wiki/File:HDMI_Connector_port_-_electronics_and_soldering.JPG",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "scenario": "A device has a damaged connector after a fall or an attempted repair. Some of the tiny contact pads on the circuit board appear lifted, so replacing the port without checking the board may leave the device malfunctioning.",
    "assessment": [
      "Examine the connector footprint under magnification and identify which connections are intact, lifted or missing.",
      "Determine whether adjacent components, traces or layers were affected. A visible pad is not proof of electrical continuity.",
      "Use appropriate board references and testing to determine which connections can be restored safely."
    ],
    "options": [
      "Replace the connector where the original footprint is undamaged.",
      "Where feasible, reconstruct affected connections and mechanically secure the replacement so normal use does not pull on fragile repairs.",
      "Confirm electrical continuity and function before returning the device. Extensive layer or trace damage can make a board impractical to repair."
    ],
    "advice": "Avoid gluing a loose connector back in or pushing it harder into place. If previous work was attempted, tell the repair technician exactly what was done.",
    "service": "/board-repair",
    "request": "board-repair",
    "guide": {
      "label": "What is microsoldering?",
      "href": "/knowledge/what-is-microsoldering"
    },
    "references": []
  },
  {
    "slug": "dead-phone-data-recovery",
    "category": "Data recovery",
    "title": "A dead phone with irreplaceable photos",
    "summary": "When getting the files back matters more than repairing the phone, the safest diagnostic path may be different.",
    "photo": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/e/ef/IPhone_disassembled.jpg",
      "width": 4707,
      "height": 3138,
      "alt": "An opened iPhone with its internal components exposed",
      "caption": "A disassembled older iPhone illustrating device internals; this is not a recovered device or a modern model teardown.",
      "creator": "Yutaka Tsutano",
      "source": "https://commons.wikimedia.org/wiki/File:IPhone_disassembled.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/"
    },
    "scenario": "A phone will not start after accidental damage. The owner has no verified backup, and the photographs and documents on the device matter more than having a working phone again.",
    "assessment": [
      "Check whether the issue is power-related, display-related or a deeper board failure without erasing content.",
      "Determine the device model, damage history and what data matters most to the authorized owner.",
      "Identify a feasible route that preserves the original data-bearing hardware. Modern device encryption and access credentials can affect what can actually be recovered."
    ],
    "options": [
      "If there is a straightforward repair that preserves the data, restore enough normal operation to allow an authorized backup or file transfer.",
      "If a board fault prevents startup, assess whether repair of the original board can make the device accessible again.",
      "If critical hardware, storage or encryption-related components are damaged, recovery may be limited, impossible or require a specialist referral. No outcome is guaranteed."
    ],
    "advice": "Do not factory reset or restore the phone if your data is the priority. If it was exposed to liquid or has a damaged battery, stop charging it and contact a repair professional. Never submit your passcode on an online request form.",
    "service": "/data-recovery",
    "request": "data-recovery",
    "guide": {
      "label": "Can data be recovered from a dead phone?",
      "href": "/knowledge/can-data-be-recovered-from-a-dead-phone"
    },
    "references": [
      {
        "label": "Apple Support — unresponsive iPhone",
        "url": "https://support.apple.com/en-us/116940"
      },
      {
        "label": "Apple Support — liquid-detection alerts",
        "url": "https://support.apple.com/en-gb/102643"
      }
    ]
  },
  {
    "slug": "failing-hard-drive",
    "category": "Data recovery",
    "title": "A hard drive that clicks or disappears",
    "summary": "When an external drive drops out, makes unusual noises or asks to be formatted, protecting the files comes first.",
    "photo": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/6/6a/Hard_Disk_Repairing.jpg",
      "width": 5000,
      "height": 3330,
      "alt": "Hard disk hardware and its internal assembly",
      "caption": "An illustrative photograph of hard-disk hardware. Do not open a drive yourself; internal mechanical work requires specialized facilities.",
      "creator": "Girish stellar",
      "source": "https://commons.wikimedia.org/wiki/File:Hard_Disk_Repairing.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "scenario": "An external hard drive suddenly becomes unreadable, disconnects repeatedly, or makes unusual clicking or grinding sounds. The files are not available anywhere else.",
    "assessment": [
      "Distinguish an enclosure or connection problem from the drive itself. Record the model, symptoms and whether it was dropped.",
      "Mechanical noises or failure to detect can indicate serious issues; unnecessary power cycles can worsen some failures.",
      "A recovery specialist evaluates whether the medium can be safely read or imaged, or whether specialist mechanical recovery is needed."
    ],
    "options": [
      "For eligible connection or logical faults, evaluate a non-destructive recovery path and copy recoverable files to separate media.",
      "For suspected mechanical damage, avoid opening or experimenting with the drive and arrange appropriate specialist evaluation.",
      "The recoverable file set depends on the condition of the media. A quote and recovery plan should precede paid work."
    ],
    "advice": "If the files are important, stop using a drive with abnormal grinding or persistent clicking. Do not format, run repair utilities that write to it, freeze it or open its casing. Tell us what happened before shipping.",
    "service": "/data-recovery",
    "request": "data-recovery",
    "guide": {
      "label": "Data recovery services",
      "href": "/data-recovery"
    },
    "references": [
      {
        "label": "Seagate — identifying hard-drive sounds",
        "url": "https://www.seagate.com/support/kb/identifying-hard-drive-sounds-and-determining-what-they-mean/"
      }
    ]
  },
  {
    "slug": "board-short-diagnostics",
    "category": "Board repair",
    "title": "A device that won’t power on: looking beyond parts",
    "summary": "A replacement battery or charging port does not always fix a no-power fault. Learn how a board assessment helps isolate the cause.",
    "photo": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/8/83/Soldering_Surface-mount_components_with_a_Stereo_microscope.jpg",
      "width": 2592,
      "height": 1944,
      "alt": "Surface-mount electronics being soldered with a stereo microscope",
      "caption": "Microscope-assisted surface-mount work, illustrating precision electronics soldering.",
      "creator": "Brandon Stafford",
      "source": "https://commons.wikimedia.org/wiki/File:Soldering_Surface-mount_components_with_a_Stereo_microscope.jpg",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "scenario": "A device remains unresponsive after basic checks. A previous battery or port replacement made no difference, suggesting that the problem could be further into the power or charging circuitry.",
    "assessment": [
      "Gather the history: drops, liquid exposure, unusual heat and previous work may help narrow the possibilities.",
      "An experienced technician checks power delivery, relevant board connections and visible damage with appropriate equipment.",
      "A board fault may involve a short, a damaged component or a broken connection. Proper diagnosis comes before component replacement."
    ],
    "options": [
      "Repair the identified fault where damaged components and connections can be safely restored.",
      "If the data matters, prioritize preserving the original board and avoid unnecessary replacement or resets.",
      "Test normal power-up and other relevant functions after work. Some faults require further diagnosis or may not be economically repairable."
    ],
    "advice": "If the device gets unusually hot, has a swollen battery or has been exposed to liquid, stop using and charging it. Do not attempt board-level soldering without appropriate training and equipment.",
    "service": "/board-repair",
    "request": "board-repair",
    "guide": {
      "label": "Signs of phone board damage",
      "href": "/knowledge/signs-your-phone-has-board-damage"
    },
    "references": []
  }
];

export function findBenchBreakdown(slug: string) {
  return BENCH_BREAKDOWNS.find(item => item.slug === slug);
}
