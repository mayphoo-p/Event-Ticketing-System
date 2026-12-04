# Event-Ticketing-System

## Project Overview
ChainTicket is a blockchain-based event ticketing system that allows event organizers to create and manage events while customers can browse events and purchase tickets using Ethereum (ETH). Smart contracts are used to process bookings and record transactions on the blockchain.

## Features

### Customer
- Connect MetaMask wallet
- Browse available events
- Book tickets using ETH
- View booking history

### Event Organizer
- Connect organizer wallet
- Create and manage events
- View ticket sales and event revenue
- Withdraw event funds

## Technologies Used
- HTML
- CSS
- JavaScript
- Solidity
- Ethereum Blockchain
- Ethers.js
- MetaMask

## Project Structure

```text
ChainTicket-Split/
├── owner.html
├── customer.html
├── css/
│   └── style.css
└── js/
    ├── config.js
    ├── wallet.js
    ├── owner.js
    └── customer.js
```

## Installation and Setup

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Deploy the Solidity smart contract using Remix IDE.
4. Copy the deployed contract address.
5. Update the contract address in `js/config.js`.
6. Install the Live Server extension in VS Code.
7. Open `owner.html` using Live Server.
8. Connect MetaMask to the correct blockchain network.

## How to Use

1. Connect the organizer's MetaMask wallet.
2. Create an event with event details.
3. Open the customer page.
4. Connect a customer wallet.
5. Browse available events and select tickets.
6. Confirm the payment through MetaMask.
7. View booking details in the My Tickets section.

## Project Purpose

This project demonstrates the application of blockchain technology and smart contracts in developing a transparent and decentralized event ticketing system.

## Project Information

- **Project Name:** ChainTicket
- **Project Type:** Academic Project
- **Category:** Blockchain-Based Web Application
