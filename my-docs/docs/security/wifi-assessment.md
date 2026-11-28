# Authorized Wi-Fi Security Assessment

Use this page to plan and document a defensive review of a wireless network
that you own or are explicitly authorized to assess.

!!! warning "Authorization and scope"
    Get written permission before testing. Record the approved locations,
    network names, dates, contacts, and allowed activities. Do not assess
    neighboring networks or disrupt service. Stop if activity affects users
    or systems outside the agreed scope.

## About the tools

Aircrack-ng is a suite of wireless network assessment tools. Airodump-ng is
one of its wireless monitoring tools. This guide does not provide instructions
for capturing traffic, disrupting connections, collecting authentication
material, or attempting to recover Wi-Fi passwords. Use approved vendor
management and monitoring tools for the checks below.

## Defensive review

- Inventory access points and confirm each device is approved and up to date.
- Use WPA3-Personal or WPA3-Enterprise where supported; otherwise use
  WPA2-AES. Avoid obsolete or mixed legacy security modes.
- Disable Wi-Fi Protected Setup (WPS) if it is not required.
- Replace default administrator credentials and use unique, strong Wi-Fi
  credentials. Use individual accounts or credentials where the network
  supports them.
- Put guest and untrusted devices on an isolated network; verify they cannot
  reach internal systems.
- Review access-point and controller alerts for unknown devices or
  configuration changes, then investigate through approved processes.

## Record findings

For each issue, note the affected access point or network, the evidence
source, the impact, and a recommended fix. Avoid storing secrets or
unnecessary user data in notes. Share findings only with the authorized
network owner, apply approved remediation, and verify the updated
configuration afterward.
