# ImageWeb

A single-user photo gallery. Photos are tagged automatically when they are uploaded, and found again by searching their tags.

## Language

**Photo**:
A picture the user has uploaded to the gallery.
_Avoid_: Image, picture

**Label**:
One of Google Vision's guesses about what a photo shows, together with Vision's confidence score (0 to 1) for that guess.
_Avoid_: Tag (a label only becomes a tag once it is kept)

**Tag**:
A label that was kept because its confidence score reached the threshold. Tags belong to a photo and are what search matches against.
_Avoid_: Keyword, label

**Untagged**:
A photo with no tags, either because tagging failed or because no label was confident enough.
