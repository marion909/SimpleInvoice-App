import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme, Text } from 'react-native-paper';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { useState, useEffect } from 'react';

const TABS_PER_PAGE = 4;

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const [currentPage, setCurrentPage] = useState(0);
  const totalTabs = state.routes.length;
  const totalPages = Math.ceil(totalTabs / TABS_PER_PAGE);
  
  // Calculate which page the current tab is on and switch to it
  useEffect(() => {
    const currentTabPage = Math.floor(state.index / TABS_PER_PAGE);
    if (currentTabPage !== currentPage) {
      setCurrentPage(currentTabPage);
    }
  }, [state.index]);
  
  const startIndex = currentPage * TABS_PER_PAGE;
  const endIndex = Math.min(startIndex + TABS_PER_PAGE, totalTabs);
  const visibleRoutes = state.routes.slice(startIndex, endIndex);
  
  const canGoLeft = currentPage > 0;
  const canGoRight = currentPage < totalPages - 1;
  
  const screenWidth = Dimensions.get('window').width;
  const arrowWidth = 40;
  const availableWidth = screenWidth - (canGoLeft ? arrowWidth : 0) - (canGoRight ? arrowWidth : 0);
  const tabWidth = availableWidth / TABS_PER_PAGE;
  
  return (
    <View style={[styles.tabBarContainer, { 
      backgroundColor: theme.colors.surface,
      borderTopColor: theme.colors.outline,
    }]}>
      <View style={styles.tabBarRow}>
        {/* Left Arrow */}
        {canGoLeft && (
          <TouchableOpacity
            style={[styles.arrowButton, { width: arrowWidth }]}
            onPress={() => setCurrentPage(currentPage - 1)}
          >
            <Ionicons name="chevron-back" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
        
        {/* Visible Tabs */}
        <View style={styles.tabsContainer}>
          {visibleRoutes.map((route, index) => {
            const actualIndex = startIndex + index;
            const { options } = descriptors[route.key];
            const label = options.title ?? route.name;
            const isFocused = state.index === actualIndex;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const color = isFocused ? theme.colors.primary : theme.colors.onSurfaceVariant;

            return (
              <TouchableOpacity
                key={route.key}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                onPress={onPress}
                style={[styles.tabItem, { width: tabWidth }]}
              >
                {options.tabBarIcon?.({ color, focused: isFocused, size: 24 })}
                <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>
                  {label as string}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        
        {/* Right Arrow */}
        {canGoRight && (
          <TouchableOpacity
            style={[styles.arrowButton, { width: arrowWidth }]}
            onPress={() => setCurrentPage(currentPage + 1)}
          >
            <Ionicons name="chevron-forward" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
    paddingTop: 8,
  },
  tabBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabsContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  arrowButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 4,
  },
});

export default function TabsLayout() {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.dashboard'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'home' : 'home-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="invoices"
        options={{
          title: t('tabs.invoices'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'document-text' : 'document-text-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="quotes"
        options={{
          title: t('tabs.quotes'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'reader' : 'reader-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="orders"
        options={{
          title: t('tabs.orders'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'clipboard' : 'clipboard-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="clients"
        options={{
          title: t('tabs.clients'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'people' : 'people-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="articles"
        options={{
          title: t('tabs.articles'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'pricetags' : 'pricetags-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.settings'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'settings' : 'settings-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}
