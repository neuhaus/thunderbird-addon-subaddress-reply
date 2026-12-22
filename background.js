import { resolveReplyFrom } from "./subaddress.js";

async function getReplyComposeDetails(tab) {
    if (tab.type !== "messageCompose" || tab.id == null) {
        return null;
    }

    const composeDetails = await messenger.compose.getComposeDetails(tab.id);
    if (composeDetails.type !== "reply" || composeDetails.relatedMessageId == null) {
        return null;
    }
    return composeDetails;
}

async function handleTabCreation(tab) {
    const composeDetails = await getReplyComposeDetails(tab);
    if (!composeDetails) {
        return;
    }

    const originalMessage = await messenger.messages.get(composeDetails.relatedMessageId);
    if (!originalMessage) {
        return;
    }

    const newFrom = await resolveReplyFrom(composeDetails, originalMessage);
    if (!newFrom) {
        return;
    }

    await messenger.compose.setComposeDetails(tab.id, { from: newFrom });
}

messenger.tabs.onCreated.addListener((tab) => {
    handleTabCreation(tab).catch(console.error);
});
