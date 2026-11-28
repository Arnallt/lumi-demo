import { Composition } from "remotion";
import { Connect, Hello, Words } from "./Lumi";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Hello" component={Hello} durationInFrames={150} fps={30} width={1280} height={720} />
      <Composition id="Words" component={Words} durationInFrames={150} fps={30} width={1280} height={720} />
      <Composition id="Connect" component={Connect} durationInFrames={240} fps={30} width={1280} height={720} />
    </>
  );
};
