# Subaddress Reply

This Thunderbird Add-on handles replying to a messages that were sent to a
[subaddress](https://en.wikipedia.org/wiki/Email_address#Sub-addressing).

It works with both `+` (typically used in postfix, gmail) and `-` (qmail) as the 
subaddress separator and requires Thunderbird 137 or newer.

An example:

1. You primary mail address is user@example.org
2. You receive a mail to the subaddress user+mailinglists@example.org
3. When you reply to this mail the sender is set to user+mailinglists@example.org by this Add-on

## Permissions

These permissions are required by the Add-on for these reasons:

### `compose`

We fetch the Compose details to check if the created message is a reply to a message sent to a subaddress.

If it is a reply we set the From-Address to the subaddress if required.

### `messagesRead`

We fetch the message that the user replies to. The message is needed to get its recipients to check if it
was sent to a subaddress.
