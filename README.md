# RepairLoop

A local-first repair and reuse log for households and community groups. Record what you observed, choose a safe route to qualified help, and keep the result visible.

## Run and test

```sh
npm test
npm run check
npm start
```

The app is static, works offline, and needs no install or runtime dependency.

## MVP and limits

Log an item, category, observation, date, and one of four next-step routes: maker support, a qualified repairer, a repair/reuse group, or a local collection service. Mark a log entry planned or completed; export, import, and reset the log. It does not diagnose faults, recommend parts, provide repair procedures, or guarantee that a repair is safe or economical.

## Privacy, errors, and safety

Records stay in this browser profile. No account, telemetry, or upload exists. Use generic item labels and avoid private addresses or serial numbers in notes. Exported backups may contain your descriptions.

Invalid form entries and invalid imports are rejected without changing saved data. Corrupt local data is preserved while editing is paused; import a supported backup or explicitly choose **Start fresh**. Storage errors switch to tab-only mode with an export warning.

This app deliberately gives no DIY repair instructions. If an item is hot, smoking, sparking, swollen, leaking, or smells like it is burning, stop using it, do not open or handle it, and contact qualified local help or emergency services as appropriate. Follow local disposal guidance for batteries and electronics.

## Improve over time

Use opt-in feedback from repair cafés, reuse groups, and households; submit only synthetic reproductions. Contributions should be checked for safe wording, accessibility, and tests. Do not add how-to steps for electrical, chemical, battery, or other hazardous work. No telemetry or self-modifying code.

## Problem context

The [Global E-waste Monitor 2024](https://ewastemonitor.info/the-global-e-waste-monitor-2024/) describes limited repair options and inadequate e-waste management as contributing challenges. The [European Environment Agency's waste and recycling overview](https://www.eea.europa.eu/en/topics/in-depth/waste-and-recycling) describes keeping products in use and improving repairability as part of waste prevention. These sources motivate a log and safe-routing tool; they do not prove this MVP reduces waste.

