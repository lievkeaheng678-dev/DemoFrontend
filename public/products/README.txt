Place your product images in this folder named after each item's ItemId.

Supported formats (checked in this order):
  - <ItemId>.jpg
  - <ItemId>.jpeg
  - <ItemId>.png
  - <ItemId>.webp

Examples:
  - 1.jpg   -> displayed for Item #1
  - 2.png   -> displayed for Item #2
  - 15.webp -> displayed for Item #15

If the backend API returns an imageUrl / ImageUrl / images field for an item,
that backend image is always shown first. These local files are used as the
automatic fallback when the backend does not provide an image.
