'use client';

import { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';

import {
  Ionicons,
  FontAwesome5,
} from '@expo/vector-icons';

interface Participant {
  id: string;
  name: string;
}

interface Winner {
  id: string;
  name: string;
  date: string;
}

export default function SorteioScreen() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [name, setName] = useState('');
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<Winner[]>([]);
  const [rolling, setRolling] = useState(false);
  const [highlighted, setHighlighted] = useState<string | null>(null);

  const totalParticipants = useMemo(
    () => participants.length,
    [participants]
  );

  const addParticipant = () => {
    if (!name.trim()) return;

    const newParticipant: Participant = {
      id: Math.random().toString(),
      name: name.trim(),
    };

    setParticipants((prev) => [...prev, newParticipant]);
    setName('');
  };

  const removeParticipant = (id: string) => {
    setParticipants((prev) =>
      prev.filter((p) => p.id !== id)
    );
  };

  const drawWinner = () => {
    if (participants.length === 0 || rolling) return;

    setWinner(null);
    setRolling(true);

    let count = 0;

    const animation = setInterval(() => {
      const random =
        participants[
          Math.floor(
            Math.random() * participants.length
          )
        ];

      setHighlighted(random.name);

      count++;

      if (count > 20) {
        clearInterval(animation);

        const selected =
          participants[
            Math.floor(
              Math.random() * participants.length
            )
          ];

        setHighlighted(selected.name);
        setWinner(selected.name);

        setHistory((prev) => [
          {
            id: Math.random().toString(),
            name: selected.name,
            date: new Date().toLocaleTimeString(
              'pt-BR'
            ),
          },
          ...prev,
        ]);

        setRolling(false);
      }
    }, 100);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.cards}>
            ♠ ♥ ♦ ♣
          </Text>

          <Text style={styles.subLogo}>
            CASINO EDITION
          </Text>
        </View>

        {/* INPUT */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons
              name="person-add"
              size={18}
              color="#c9a84c"
            />

            <Text style={styles.cardTitle}>
              Adicionar jogador
            </Text>
          </View>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nome do participante"
            placeholderTextColor="rgba(201,168,76,0.35)"
            style={styles.input}
            onSubmitEditing={addParticipant}
          />

          <TouchableOpacity
            style={styles.addButton}
            onPress={addParticipant}
          >
            <Text style={styles.addButtonText}>
              + Adicionar
            </Text>
          </TouchableOpacity>
        </View>

        {/* PARTICIPANTES */}
        <View style={styles.card}>
          <View
            style={[
              styles.row,
              styles.spaceBetween,
            ]}
          >
            <View style={styles.row}>
              <Ionicons
                name="people"
                size={18}
                color="#c9a84c"
              />

              <Text style={styles.cardTitle}>
                Participantes
              </Text>
            </View>

            <View style={styles.counter}>
              <Text style={styles.counterText}>
                {totalParticipants}
              </Text>
            </View>
          </View>

          {participants.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                Nenhum participante ainda
              </Text>
            </View>
          ) : (
            <FlatList
              data={participants}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              contentContainerStyle={{
                gap: 10,
                marginTop: 16,
              }}
              renderItem={({ item, index }) => (
                <View
                  style={styles.participantCard}
                >
                  <View style={styles.row}>
                    <View
                      style={styles.numberCircle}
                    >
                      <Text
                        style={styles.numberText}
                      >
                        {index + 1}
                      </Text>
                    </View>

                    <Text
                      style={
                        styles.participantName
                      }
                    >
                      {item.name}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() =>
                      removeParticipant(item.id)
                    }
                  >
                    <Ionicons
                      name="trash"
                      size={18}
                      color="#c0392b"
                    />
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </View>

        {/* RESULTADO */}
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>
            Resultado
          </Text>

          <View style={styles.resultBox}>
            {highlighted ? (
              <Text
                style={[
                  styles.resultName,
                  rolling &&
                    styles.resultNameRolling,
                ]}
              >
                {highlighted}
              </Text>
            ) : (
              <Text style={styles.waitingText}>
                Aguardando sorteio...
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.drawButton,
              (participants.length === 0 ||
                rolling) &&
                styles.drawButtonDisabled,
            ]}
            disabled={
              participants.length === 0 || rolling
            }
            onPress={drawWinner}
          >
            <Ionicons
              name="play"
              size={18}
              color="#f0d080"
            />

            <Text style={styles.drawButtonText}>
              {rolling
                ? 'SORTEANDO...'
                : 'INICIAR SORTEIO'}
            </Text>
          </TouchableOpacity>

          {winner && !rolling && (
            <View style={styles.winnerCard}>
              <FontAwesome5
                name="trophy"
                size={38}
                color="#c9a84c"
              />

              <Text style={styles.winnerLabel}>
                GRANDE VENCEDOR
              </Text>

              <Text style={styles.winnerName}>
                {winner}
              </Text>
            </View>
          )}
        </View>

        {/* HISTÓRICO */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Ionicons
              name="time"
              size={18}
              color="#c9a84c"
            />

            <Text style={styles.cardTitle}>
              Histórico
            </Text>
          </View>

          {history.length === 0 ? (
            <Text
              style={[
                styles.emptyText,
                { marginTop: 16 },
              ]}
            >
              Nenhum sorteio realizado ainda.
            </Text>
          ) : (
            <FlatList
              data={history}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              contentContainerStyle={{
                gap: 10,
                marginTop: 16,
              }}
              renderItem={({ item, index }) => (
                <View style={styles.historyItem}>
                  <View>
                    <Text
                      style={styles.historyName}
                    >
                      #{index + 1} — {item.name}
                    </Text>

                    <Text
                      style={styles.historyDate}
                    >
                      {item.date}
                    </Text>
                  </View>

                  <FontAwesome5
                    name="trophy"
                    size={16}
                    color="#c9a84c"
                  />
                </View>
              )}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0a3d1f',
  },

  scroll: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    alignItems: 'center',
    marginBottom: 26,
  },

  cards: {
    color: '#c9a84c',
    letterSpacing: 8,
    marginBottom: 6,
    fontSize: 18,
  },

  logo: {
    color: '#f0d080',
    fontSize: 42,
    fontWeight: '900',
  },

  logoAccent: {
    color: '#c0392b',
  },

  subLogo: {
    marginTop: 6,
    color: '#c9a84c',
    letterSpacing: 4,
    fontSize: 11,
  },

  card: {
    backgroundColor: '#1a0a0a',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 22,
    padding: 18,
    marginBottom: 20,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  spaceBetween: {
    justifyContent: 'space-between',
  },

  cardTitle: {
    color: '#c9a84c',
    fontSize: 15,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: '700',
  },

  input: {
    marginTop: 16,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#f0d080',
  },

  addButton: {
    marginTop: 14,
    backgroundColor: '#8b1a1a',
    borderWidth: 1,
    borderColor: '#c9a84c',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },

  addButtonText: {
    color: '#f0d080',
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },

  counter: {
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },

  counterText: {
    color: '#c9a84c',
    fontWeight: '700',
  },

  emptyBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 16,
    padding: 22,
    marginTop: 16,
    alignItems: 'center',
  },

  emptyText: {
    color: 'rgba(201,168,76,0.4)',
  },

  participantCard: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  numberCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1a6b3a',
    borderWidth: 2,
    borderColor: '#c9a84c',
    alignItems: 'center',
    justifyContent: 'center',
  },

  numberText: {
    color: '#f0d080',
    fontWeight: '900',
  },

  participantName: {
    color: '#f0d080',
    fontSize: 16,
  },

  resultCard: {
    backgroundColor: '#1a0a0a',
    borderWidth: 2,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 28,
    padding: 24,
    marginBottom: 20,
  },

  resultLabel: {
    textAlign: 'center',
    color: 'rgba(201,168,76,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 4,
    marginBottom: 20,
    fontSize: 11,
  },

  resultBox: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },

  resultName: {
    color: '#f0d080',
    fontSize: 42,
    fontWeight: '900',
    textAlign: 'center',
  },

  resultNameRolling: {
    color: '#c0392b',
  },

  waitingText: {
    color: 'rgba(201,168,76,0.25)',
    fontSize: 16,
  },

  drawButton: {
    backgroundColor: '#8b1a1a',
    borderWidth: 2,
    borderColor: '#c9a84c',
    borderRadius: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  drawButtonDisabled: {
    opacity: 0.4,
  },

  drawButtonText: {
    color: '#f0d080',
    fontWeight: '900',
    letterSpacing: 2,
  },

  winnerCard: {
    marginTop: 24,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderWidth: 2,
    borderColor: '#c9a84c',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },

  winnerLabel: {
    marginTop: 12,
    color: '#c9a84c',
    letterSpacing: 4,
    fontWeight: '700',
    fontSize: 11,
  },

  winnerName: {
    marginTop: 10,
    color: '#f0d080',
    fontSize: 38,
    fontWeight: '900',
    textAlign: 'center',
  },

  historyItem: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  historyName: {
    color: '#f0d080',
    fontWeight: '700',
    marginBottom: 4,
  },

  historyDate: {
    color: 'rgba(201,168,76,0.45)',
    fontSize: 12,
  },
});