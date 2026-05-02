# Fonts

Drop these `.ttf` files into `apps/ios/Storyborn/Resources/Fonts/`, then rerun
`xcodegen` from `apps/ios/`.

| File                          | Family / weight        | Source |
| ----------------------------- | ---------------------- | ------ |
| DMSerifDisplay-Regular.ttf    | DM Serif Display 400   | https://fonts.google.com/specimen/DM+Serif+Display |
| DMSerifDisplay-Italic.ttf     | DM Serif Display 400 i | https://fonts.google.com/specimen/DM+Serif+Display |
| Fraunces-Light.ttf            | Fraunces 300           | https://fonts.google.com/specimen/Fraunces |
| Fraunces-LightItalic.ttf      | Fraunces 300 i         | https://fonts.google.com/specimen/Fraunces |
| Fraunces-Regular.ttf          | Fraunces 400           | https://fonts.google.com/specimen/Fraunces |
| Fraunces-Italic.ttf           | Fraunces 400 i         | https://fonts.google.com/specimen/Fraunces |
| Fraunces-Medium.ttf           | Fraunces 500           | https://fonts.google.com/specimen/Fraunces |
| Geist-Light.ttf               | Geist 300              | https://fonts.google.com/specimen/Geist |
| Geist-Regular.ttf             | Geist 400              | https://fonts.google.com/specimen/Geist |
| Geist-Medium.ttf              | Geist 500              | https://fonts.google.com/specimen/Geist |
| Geist-SemiBold.ttf            | Geist 600              | https://fonts.google.com/specimen/Geist |
| JetBrainsMono-Regular.ttf     | JetBrains Mono 400     | https://fonts.google.com/specimen/JetBrains+Mono |
| JetBrainsMono-Medium.ttf      | JetBrains Mono 500     | https://fonts.google.com/specimen/JetBrains+Mono |
| NotoSerifKR-Regular.ttf       | Noto Serif KR 400      | https://fonts.google.com/specimen/Noto+Serif+KR |
| NotoSerifKR-Medium.ttf        | Noto Serif KR 500      | https://fonts.google.com/specimen/Noto+Serif+KR |

The app falls back to system fonts when a face is missing — see
`Storyborn/Theme/Typography.swift`.
