import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Platform, ScrollView, TextInput, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance, type StyleProp, type ViewStyle } from 'react-native';

const IOS_PLATFORM = 'ios';
const REVEAL_MARGIN = 24;
const REVEAL_DELAY_MS = 80;
const KEYBOARD_ANIMATION_MS = 300;
const SCROLL_THROTTLE_MS = 16;

type RevealFocused = (extraBelow: number) => void;

const KeyboardRevealContext = createContext<RevealFocused>(() => undefined);

export const useKeyboardReveal = (): RevealFocused => useContext(KeyboardRevealContext);

type KeyboardScreenProps = {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

const getScrollDelta = (scrollTop: number, scrollHeight: number, inputTop: number, inputBottom: number): number => {
  const visibleBottom = scrollTop + scrollHeight;
  if (inputBottom + REVEAL_MARGIN > visibleBottom) {
    return inputBottom + REVEAL_MARGIN - visibleBottom;
  }
  if (inputTop - REVEAL_MARGIN < scrollTop) {
    return inputTop - REVEAL_MARGIN - scrollTop;
  }
  return 0;
};

export const KeyboardScreen = ({ style, contentContainerStyle, header, footer, children }: KeyboardScreenProps) => {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsetRef = useRef(0);
  const extraBelowRef = useRef(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const revealNow = useCallback(() => {
    const input = TextInput.State.currentlyFocusedInput();
    const scroll = scrollRef.current;
    if (!input || scroll === null) {
      return;
    }
    scroll.measureInWindow((_scrollX, scrollTop, _scrollWidth, scrollHeight) => {
      input.measureInWindow((_inputX, inputTop, _inputWidth, inputHeight) => {
        const delta = getScrollDelta(scrollTop, scrollHeight, inputTop, inputTop + inputHeight + extraBelowRef.current);
        if (delta !== 0) {
          scroll.scrollTo({ y: Math.max(0, offsetRef.current + delta), animated: true });
        }
      });
    });
  }, []);

  const reveal = useCallback(
    (extraBelow: number) => {
      extraBelowRef.current = extraBelow;
      setTimeout(revealNow, REVEAL_DELAY_MS);
    },
    [revealNow],
  );

  useEffect(() => {
    const isIos = Platform.OS === IOS_PLATFORM;
    const showSubscription = Keyboard.addListener(isIos ? 'keyboardWillShow' : 'keyboardDidShow', (event) => {
      setKeyboardHeight(isIos ? event.endCoordinates.height : 0);
      setTimeout(revealNow, isIos ? KEYBOARD_ANIMATION_MS : REVEAL_DELAY_MS);
    });
    const hideSubscription = Keyboard.addListener(isIos ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardHeight(0));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [revealNow]);

  const trackScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offsetRef.current = event.nativeEvent.contentOffset.y;
  };

  return (
    <View style={[style, { paddingBottom: keyboardHeight }]}>
      {header}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={contentContainerStyle}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onScroll={trackScroll}
        scrollEventThrottle={SCROLL_THROTTLE_MS}
      >
        <KeyboardRevealContext.Provider value={reveal}>{children}</KeyboardRevealContext.Provider>
      </ScrollView>
      {footer}
    </View>
  );
};
