import SwiftUI

struct SceneHeader: View {
    let scene: Scene
    let beatCount: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .firstTextBaseline, spacing: 10) {
                Text(scene.koreanLabel)
                    .font(.storyborn(.korean(16)))
                    .foregroundStyle(StorybornColors.vermilion)
                Text("SCENE \(String(format: "%02d", scene.number)) · \(scene.beats.count) / \(beatCount)")
                    .font(.storyborn(.mono(9, .regular)))
                    .tracking(StorybornTracking.labelWidest)
                    .foregroundStyle(StorybornColors.dust)
            }

            Text(scene.title)
                .font(.storyborn(.display(38)))
                .tracking(StorybornTracking.displayTight)
                .foregroundStyle(StorybornColors.ink)
                .lineSpacing(0)
        }
    }
}
