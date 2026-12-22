const SUBADDRESS_DELIMITERS = ["+", "-"];

function formatDisplayName(name) {
    const needsQuoting = /[()<>\[\]:;@\\,."]/.test(name) || /^\s|\s$/.test(name);
    return needsQuoting
        ? '"' + name.replace(/([\\"])/g, '\\$1') + '"'
        : name;
}

function splitAddress(address) {
    const separatorIndex = address.lastIndexOf("@");
    if (separatorIndex < 1 || separatorIndex === address.length - 1) {
        return null;
    }
    return {
        local: address.slice(0, separatorIndex),
        domain: address.slice(separatorIndex + 1)
    };
}

export function buildNewFrom(address, name) {
    if (!name) {
        return address;
    }
    return formatDisplayName(name) + " <" + address + ">";
}

export async function parseAddress(header) {
    if (typeof header !== "string") {
        return null;
    }
    const addresses = await messenger.messengerUtilities.parseMailboxString(header);
    if (!addresses || !addresses.length) {
        return null;
    }
    const mailbox = addresses.find((part) => part.email);
    if (!mailbox || !mailbox.email) {
        return null;
    }
    const addressParts = splitAddress(mailbox.email);
    if (!addressParts) {
        return null;
    }
    return {
        name: mailbox.name,
        address: mailbox.email,
        ...addressParts
    };
}

export async function extractRecipientAddresses(message) {
    const allRecipients = [
        ...(message.recipients || []),
        ...(message.ccList || []),
        ...(message.bccList || [])
    ];
    const allAddresses = [];
    for (const recipient of allRecipients) {
        const addressParts = await parseAddress(recipient);
        if (addressParts && addressParts.address) {
            allAddresses.push(addressParts);
        }
    }
    return allAddresses;
}

export function detectSubaddress(identityAddress, originalRecipients) {
    if (!identityAddress.local || !identityAddress.domain) {
        return null;
    }

    const identityLocal = identityAddress.local.toLowerCase();
    const identityDomain = identityAddress.domain.toLowerCase();

    const match = originalRecipients.find((recipient) => {
        if (!recipient.local || !recipient.domain) {
            return false;
        }
        if (recipient.domain.toLowerCase() !== identityDomain) {
            return false;
        }

        const recipientLocal = recipient.local.toLowerCase();
        return SUBADDRESS_DELIMITERS.some((delimiter) => {
            const prefix = identityLocal + delimiter;
            return recipientLocal.startsWith(prefix) && recipientLocal.length > prefix.length;
        });
    });

    return match ? match.address : null;
}

export async function resolveReplyFrom(composeDetails, originalMessage) {
    const composeFrom = await parseAddress(composeDetails.from);
    if (!composeFrom || !composeFrom.address) {
        return null;
    }

    const originalRecipients = await extractRecipientAddresses(originalMessage);
    const composeAddress = composeFrom.address.toLowerCase();
    if (originalRecipients.some((recipient) => recipient.address.toLowerCase() === composeAddress)) {
        return null;
    }

    const matchingSubaddress = detectSubaddress(composeFrom, originalRecipients);
    if (!matchingSubaddress) {
        return null;
    }

    return buildNewFrom(matchingSubaddress, composeFrom.name);
}
